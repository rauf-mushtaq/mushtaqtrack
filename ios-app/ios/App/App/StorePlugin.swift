import Capacitor
import StoreKit

// The Pro cars are one-off in-app purchases (non-consumable). The game reaches
// this through window.Capacitor.Plugins.MTStore:
//   products({ ids })  -> { products: [{ id, price }] }   (price in the player's currency)
//   owned()            -> { ids }                          (what this Apple account has bought)
//   buy({ id })        -> { status: "bought" | "pending" | "cancelled", ids? }
//   restore()          -> { ids }                          (after syncing with the App Store)
// and an "owned" event ({ ids }) when a purchase arrives later (Ask to Buy,
// another device, a refund).
@objc(StorePlugin)
public class StorePlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "StorePlugin"
    public let jsName = "MTStore"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "products", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "owned", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "buy", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "restore", returnType: CAPPluginReturnPromise)
    ]
    private var updates: Task<Void, Never>?

    @objc override public func load() {
        // Purchases that finish outside buy() (approved later, made on another device).
        updates = Task.detached { [weak self] in
            for await result in Transaction.updates {
                if case .verified(let transaction) = result { await transaction.finish() }
                let ids = await StorePlugin.ownedIds()
                self?.notifyListeners("owned", data: ["ids": ids])
            }
        }
    }

    deinit { updates?.cancel() }

    // Everything this Apple account owns now (refunded purchases drop out).
    static func ownedIds() async -> [String] {
        var ids: [String] = []
        for await result in Transaction.currentEntitlements {
            if case .verified(let transaction) = result, transaction.revocationDate == nil { ids.append(transaction.productID) }
        }
        return ids
    }

    @objc func products(_ call: CAPPluginCall) {
        let ids = call.getArray("ids", String.self) ?? []
        Task {
            do {
                let list = try await Product.products(for: ids)
                call.resolve(["products": list.map { ["id": $0.id, "price": $0.displayPrice] }])
            } catch {
                call.reject(error.localizedDescription)
            }
        }
    }

    @objc func owned(_ call: CAPPluginCall) {
        Task { call.resolve(["ids": await StorePlugin.ownedIds()]) }
    }

    @objc func buy(_ call: CAPPluginCall) {
        guard let id = call.getString("id") else { call.reject("No product id"); return }
        Task {
            do {
                guard let product = try await Product.products(for: [id]).first else { call.reject("This car isn't for sale right now"); return }
                switch try await product.purchase() {
                case .success(let verification):
                    guard case .verified(let transaction) = verification else { call.reject("The purchase couldn't be checked"); return }
                    await transaction.finish()
                    call.resolve(["status": "bought", "ids": await StorePlugin.ownedIds()])
                case .pending:
                    call.resolve(["status": "pending"])
                case .userCancelled:
                    call.resolve(["status": "cancelled"])
                @unknown default:
                    call.resolve(["status": "cancelled"])
                }
            } catch {
                call.reject(error.localizedDescription)
            }
        }
    }

    @objc func restore(_ call: CAPPluginCall) {
        Task {
            // Asks the player to sign in to the App Store if needed; cancelling still returns what's known.
            try? await AppStore.sync()
            call.resolve(["ids": await StorePlugin.ownedIds()])
        }
    }
}
