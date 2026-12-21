import Capacitor
import UIKit
#if canImport(GoogleMobileAds)
import GoogleMobileAds
#endif
#if canImport(UserMessagingPlatform)
import UserMessagingPlatform
#endif

// Rewarded ads from Google AdMob: watching one opens the Car Designer. The game
// reaches this through window.Capacitor.Plugins.MTAds:
//   prepare() -> { ready }   asks for consent where the law needs it (the UK and
//                            EU), starts the SDK and loads an ad, so it's ready
//   show()    -> { status: "rewarded" | "closed" | "unavailable" }
// Until Google's Mobile Ads SDK is added to the app (APP_STORE.md says how),
// show() is always "unavailable" and the game shows its own one-minute ad.
// The ad unit comes from Info.plist (MTRewardedAdUnit). Builds run from Xcode
// (Debug) always use Google's test unit, which only shows test ads, so testing
// never touches the real ads; archived builds (Release) use the real unit.
@objc(AdsPlugin)
public class AdsPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "AdsPlugin"
    public let jsName = "MTAds"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "prepare", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "show", returnType: CAPPluginReturnPromise)
    ]

#if canImport(GoogleMobileAds)
    private static let testUnit = "ca-app-pub-3940256099942544/1712485313"
    private var unitId: String {
#if DEBUG
        return AdsPlugin.testUnit
#else
        let id = (Bundle.main.object(forInfoDictionaryKey: "MTRewardedAdUnit") as? String) ?? ""
        return id.isEmpty ? AdsPlugin.testUnit : id
#endif
    }
    // All of these are only touched on the main thread.
    private var ad: RewardedAd?
    private var started = false
    private var loading: Task<Void, Never>?
    private var showing: Showing?

    @objc func prepare(_ call: CAPPluginCall) {
        Task { @MainActor in
            let ok = await self.ready()
            call.resolve(["ready": ok])
        }
    }

    @objc func show(_ call: CAPPluginCall) {
        Task { @MainActor in
            guard self.showing == nil, await self.ready(), let ad = self.ad, let vc = self.bridge?.viewController else {
                call.resolve(["status": "unavailable"])
                return
            }
            self.ad = nil
            let s = Showing(call: call) { [weak self] in
                // The next ad starts loading as soon as this one is closed.
                DispatchQueue.main.async { self?.showing = nil; Task { @MainActor in _ = await self?.ready() } }
            }
            self.showing = s // the ad holds its delegate weakly
            ad.fullScreenContentDelegate = s
            ad.present(from: vc) { s.earned = true }
        }
    }

    // Consent first (where it's needed), then the SDK, then an ad.
    @MainActor private func ready() async -> Bool {
        if !started {
            await gatherConsent()
            guard canRequestAds() else { return false }
            MobileAds.shared.start(completionHandler: nil)
            started = true
        }
        if ad == nil {
            if loading == nil {
                loading = Task { @MainActor in
                    do { self.ad = try await RewardedAd.load(with: self.unitId, request: Request()) } catch { self.ad = nil }
                    self.loading = nil
                }
            }
            await loading?.value
        }
        return ad != nil
    }

#if canImport(UserMessagingPlatform)
    @MainActor private func gatherConsent() async {
        do {
            try await ConsentInformation.shared.requestConsentInfoUpdate(with: RequestParameters())
            try await ConsentForm.loadAndPresentIfRequired(from: bridge?.viewController)
        } catch {
            // No answer from Google this time: ads only if consent was given before.
        }
    }
    private func canRequestAds() -> Bool { ConsentInformation.shared.canRequestAds }
#else
    @MainActor private func gatherConsent() async {}
    private func canRequestAds() -> Bool { true }
#endif

    // One ad on screen: says how it ended once it's closed.
    private final class Showing: NSObject, FullScreenContentDelegate {
        let call: CAPPluginCall
        let done: () -> Void
        var earned = false
        private var finished = false
        init(call: CAPPluginCall, done: @escaping () -> Void) { self.call = call; self.done = done }

        func adDidDismissFullScreenContent(_ ad: FullScreenPresentingAd) { finish(earned ? "rewarded" : "closed") }
        func ad(_ ad: FullScreenPresentingAd, didFailToPresentFullScreenContentWithError error: Error) { finish("unavailable") }
        private func finish(_ status: String) {
            guard !finished else { return }
            finished = true
            call.resolve(["status": status])
            done()
        }
    }
#else
    @objc func prepare(_ call: CAPPluginCall) { call.resolve(["ready": false]) }
    @objc func show(_ call: CAPPluginCall) { call.resolve(["status": "unavailable"]) }
#endif
}
