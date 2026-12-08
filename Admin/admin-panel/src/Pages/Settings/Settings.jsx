
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  Store,
  Share2,
  Truck,
  Receipt,
  CreditCard,
  Save,
  RefreshCw,
  Settings as SettingsIcon,
} from "lucide-react";

import {
  getSettings,
  updateSettings,
} from "../../Services/settingApi";

const initialSettings = {
  storeName: "Nivioma",
  storeEmail: "",
  storePhone: "",
  storeAddress: "",
  logo: "",
  favicon: "",
  socialLinks: {
    instagram: "",
    facebook: "",
    youtube: "",
    pinterest: "",
  },
  shippingFee: 0,
  freeShippingMinimum: 0,
  taxPercentage: 0,
  paymentMethods: {
    cod: true,
    online: true,
  },
};

const Settings = () => {
  const [settings, setSettings] = useState(initialSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
 

  useEffect(() => {
    fetchSettings();
  }, []);

 const fetchSettings = async () => {
  try {
    setLoading(true);

    const response = await getSettings();

    if (response.settings) {
      setSettings({
        ...initialSettings,
        ...response.settings,
        socialLinks: {
          ...initialSettings.socialLinks,
          ...response.settings.socialLinks,
        },
        paymentMethods: {
          ...initialSettings.paymentMethods,
          ...response.settings.paymentMethods,
        },
      });
    }
  } catch (error) {
    console.error("Fetch settings error:", error);

    toast.error(
      error.response?.data?.message ||
        "Failed to load settings"
    );
  } finally {
    setLoading(false);
  }
};

  const handleChange = (e) => {
    const { name, value } = e.target;

    setSettings((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleNestedChange = (section, name, value) => {
    setSettings((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [name]: value,
      },
    }));
  };

  const handleSave = async (e) => {
  e.preventDefault();

  const toastId = toast.loading("Saving settings...");

  try {
    setSaving(true);

    const payload = {
      ...settings,
      shippingFee: Number(settings.shippingFee),
      freeShippingMinimum: Number(settings.freeShippingMinimum),
      taxPercentage: Number(settings.taxPercentage),
    };

    await updateSettings(payload);

    toast.success("Settings saved successfully!", {
      id: toastId,
    });
  } catch (error) {
    console.error("Save settings error:", error);

    toast.error(
      error.response?.data?.message ||
        "Failed to save settings",
      { id: toastId }
    );
  } finally {
    setSaving(false);
  }
};

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20 text-gray-500">
        <RefreshCw size={20} className="animate-spin mr-2" />
        Loading settings...
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#173D2A]">
            Store Settings
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage your Nivioma store configuration.
          </p>
        </div>

       <button
  type="button"
  onClick={fetchSettings}
  disabled={loading}
  className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-medium hover:bg-gray-50 disabled:opacity-50"
>
  <RefreshCw
    size={16}
    className={loading ? "animate-spin" : ""}
  />
  {loading ? "Refreshing..." : "Refresh"}
</button>
      </div>

      
      <form onSubmit={handleSave} className="space-y-6">
        {/* Store Information */}
        <Section
          icon={<Store size={20} />}
          title="Store Information"
          description="Basic information about your store."
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <InputField
              label="Store Name"
              name="storeName"
              value={settings.storeName}
              onChange={handleChange}
              required
            />

            <InputField
              label="Store Email"
              name="storeEmail"
              type="email"
              value={settings.storeEmail}
              onChange={handleChange}
            />

            <InputField
              label="Store Phone"
              name="storePhone"
              value={settings.storePhone}
              onChange={handleChange}
            />

            <InputField
              label="Store Address"
              name="storeAddress"
              value={settings.storeAddress}
              onChange={handleChange}
            />
          </div>
        </Section>

        {/* Social Media */}
        <Section
          icon={<Share2 size={20} />}
          title="Social Media Links"
          description="Connect your social media profiles."
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {Object.entries(settings.socialLinks).map(
              ([key, value]) => (
                <InputField
                  key={key}
                  label={key.charAt(0).toUpperCase() + key.slice(1)}
                  name={key}
                  value={value}
                  onChange={(e) =>
                    handleNestedChange(
                      "socialLinks",
                      key,
                      e.target.value
                    )
                  }
                  placeholder={`https://${key}.com/your-profile`}
                />
              )
            )}
          </div>
        </Section>

        {/* Shipping */}
        <Section
          icon={<Truck size={20} />}
          title="Shipping Settings"
          description="Configure delivery charges."
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <InputField
              label="Shipping Fee (₹)"
              name="shippingFee"
              type="number"
              min="0"
              value={settings.shippingFee}
              onChange={handleChange}
            />

            <InputField
              label="Free Shipping Minimum (₹)"
              name="freeShippingMinimum"
              type="number"
              min="0"
              value={settings.freeShippingMinimum}
              onChange={handleChange}
            />
          </div>
        </Section>

        {/* Tax */}
        <Section
          icon={<Receipt size={20} />}
          title="Tax Settings"
          description="Configure your store tax percentage."
        >
          <div className="max-w-md">
            <InputField
              label="Tax Percentage (%)"
              name="taxPercentage"
              type="number"
              min="0"
              max="100"
              value={settings.taxPercentage}
              onChange={handleChange}
            />
          </div>
        </Section>

        {/* Payment Methods */}
        <Section
          icon={<CreditCard size={20} />}
          title="Payment Methods"
          description="Enable or disable customer payment options."
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ToggleField
              label="Cash on Delivery"
              description="Allow customers to pay when their order arrives."
              checked={settings.paymentMethods.cod}
              onChange={(value) =>
                handleNestedChange(
                  "paymentMethods",
                  "cod",
                  value
                )
              }
            />

            <ToggleField
              label="Online Payment"
              description="Allow customers to pay online."
              checked={settings.paymentMethods.online}
              onChange={(value) =>
                handleNestedChange(
                  "paymentMethods",
                  "online",
                  value
                )
              }
            />
          </div>
        </Section>

        {/* Save Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center justify-center gap-2 px-7 py-3 rounded-xl bg-[#173D2A] text-white font-semibold hover:bg-[#245239] transition disabled:opacity-60"
          >
            {saving ? (
              <RefreshCw size={17} className="animate-spin" />
            ) : (
              <Save size={17} />
            )}

            {saving ? "Saving..." : "Save Settings"}
          </button>
        </div>
      </form>
    </div>
  );
};

// Reusable Section
const Section = ({ icon, title, description, children }) => (
  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
    <div className="flex items-center gap-3 p-5 border-b border-gray-100">
      <div className="w-10 h-10 rounded-xl bg-green-50 text-[#315E40] flex items-center justify-center">
        {icon}
      </div>

      <div>
        <h2 className="font-semibold text-[#173D2A]">
          {title}
        </h2>
        <p className="text-xs text-gray-500 mt-1">
          {description}
        </p>
      </div>
    </div>

    <div className="p-5">{children}</div>
  </div>
);

// Reusable Input
const InputField = ({
  label,
  name,
  value,
  onChange,
  type = "text",
  placeholder = "",
  required = false,
  min,
  max,
}) => (
  <div className="space-y-2">
    <label className="text-sm font-medium text-gray-700">
      {label}
    </label>

    <input
      type={type}
      name={name}
      value={value ?? ""}
      onChange={onChange}
      placeholder={placeholder}
      required={required}
      min={min}
      max={max}
      className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-[#315E40] focus:ring-2 focus:ring-green-50 text-sm"
    />
  </div>
);

// Reusable Toggle
const ToggleField = ({
  label,
  description,
  checked,
  onChange,
}) => (
  <div className="flex items-center justify-between gap-4 p-4 rounded-xl border border-gray-100">
    <div>
      <p className="text-sm font-semibold text-gray-800">
        {label}
      </p>
      <p className="text-xs text-gray-500 mt-1">
        {description}
      </p>
    </div>

    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`w-12 h-6 rounded-full p-1 transition ${
        checked ? "bg-[#315E40]" : "bg-gray-300"
      }`}
    >
      <span
        className={`block w-4 h-4 rounded-full bg-white transition ${
          checked ? "translate-x-6" : "translate-x-0"
        }`}
      />
    </button>
  </div>
);

export default Settings;
