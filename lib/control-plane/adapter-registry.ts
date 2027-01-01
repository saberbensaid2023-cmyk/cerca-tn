import type {
  ManagedSite,
  SiteAdapter,
  SiteCapability,
} from "./contracts";

export type AdapterResolution =
  | { ok: true; adapter: SiteAdapter }
  | {
      ok: false;
      code: "ADAPTER_NOT_REGISTERED" | "SITE_NOT_ACTIVE" | "SITE_CAPABILITY_UNAVAILABLE" | "ADAPTER_CAPABILITY_UNAVAILABLE";
    };

/**
 * In-memory adapter registry. Register adapters during server startup;
 * never accept adapter instances or keys directly from an untrusted client.
 */
export class AdapterRegistry {
  private readonly adapters = new Map<string, SiteAdapter>();

  register(adapter: SiteAdapter): void {
    if (!adapter.key.trim()) {
      throw new Error("Adapter key must not be empty.");
    }
    if (this.adapters.has(adapter.key)) {
      throw new Error(`Adapter "${adapter.key}" is already registered.`);
    }
    this.adapters.set(adapter.key, adapter);
  }

  resolve(
    site: ManagedSite,
    capability: SiteCapability,
  ): AdapterResolution {
    if (site.status !== "active") {
      return { ok: false, code: "SITE_NOT_ACTIVE" };
    }
    const adapter = this.adapters.get(site.adapterKey);
    if (!adapter) {
      return { ok: false, code: "ADAPTER_NOT_REGISTERED" };
    }
    if (!site.capabilities.includes(capability)) {
      return { ok: false, code: "SITE_CAPABILITY_UNAVAILABLE" };
    }
    if (!adapter.supportedCapabilities.includes(capability)) {
      return { ok: false, code: "ADAPTER_CAPABILITY_UNAVAILABLE" };
    }
    return { ok: true, adapter };
  }
}
