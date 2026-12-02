import { APP_NAME, SUPPORT_EMAIL } from "@/data/constants";
import { formatPlatformList } from "@/lib/platforms";
import { type Item, itemPath } from "@/types/apps";

/**
 * The app's own privacy policy from the database, or a generated default.
 */
export function getAppPrivacyPolicy(
  app: Item,
  siteSettings: Record<string, string> = {},
): string {
  if (app.privacyPolicy && app.privacyPolicy.trim().length > 0) {
    return app.privacyPolicy.trim();
  }

  const brand = siteSettings.site_name || APP_NAME;
  const supportEmail =
    app.supportEmail || siteSettings.support_email || SUPPORT_EMAIL;
  const platformLabel =
    formatPlatformList(app.platforms) || "all supported platforms";
  const categoryLabel = app.applicationCategory || "Software";

  const updatedDate = app.updatedAt
    ? new Date(app.updatedAt).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : new Date().toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      });

  return `## Privacy Policy for ${app.title}

Last updated: ${updatedDate}

Welcome to **${app.title}**, an official ${platformLabel} ${categoryLabel} built and published by **${brand}**.

Your privacy is paramount. This Privacy Policy explains how **${app.title}** collects, handles, and protects your information when you download, install, or interact with the application.

---

### 1. On-Device & Local-First Processing
Most operations performed inside **${app.title}** run locally on your device hardware:
- **No Unsolicited File Uploads:** Any documents, inputs, images, or records processed by ${app.title} remain strictly stored inside your private local sandbox storage.
- **Zero Third-Party Data Brokers:** We never sell, rent, monetize, or disclose your personal records to third-party advertisers or data brokers.
- **Offline Functionality:** Where applicable, core utility and offline features operate without requiring continuous server communication.

---

### 2. Information We May Process
Depending on your usage and device configuration, limited technical data may be processed:
- **Device & Operating System Diagnostics:** Standard crash reports, OS version, and performance diagnostics provided automatically by native app stores (such as Google Play Console or Apple App Store Connect) to diagnose bugs.
- **In-App Permissions:** ${app.title} requests only the minimum operating system permissions strictly necessary to deliver its declared features. You maintain control over these permissions via your device settings at any time.
- **Direct Support Inquiries:** If you contact our support desk via our Support Form or email, we receive your name, email, and description of your issue so we can assist you.

---

### 3. Cookies & Tracking Technologies
${app.title} does not incorporate intrusive third-party behavioral tracking SDKs or ad networks. For web-based components, only essential session tokens and performance telemetry are utilized to maintain application stability.

---

### 4. Data Security & Storage
We employ industry-standard encryption protocols (HTTPS/TLS) for any network requests initiated by the application. Because your primary application records stay on your personal device, the security of your stored data is guarded by your device's native lock screen, biometric security, and sandboxed storage architecture.

---

### 5. Children's Privacy
**${app.title}** does not knowingly collect personal identifiable information from children under the age of 13. If you believe that your child has provided us with personal information, please notify our support team immediately so we can remove any associated communication.

---

### 6. Changes to this Policy
We may periodically update this Privacy Policy to reflect application improvements or legal requirements. You can review the current policy at any time directly on this page or from within the application's legal settings.

---

### 7. Contact Support & Inquiries
For questions, privacy inquiries, or data access requests regarding **${app.title}**, please reach our engineering and legal team directly:

- **Support Page:** [Submit an Enquiry](${itemPath(app)}/support)
- **Direct Email:** [${supportEmail}](mailto:${supportEmail})
- **Publisher:** ${brand} (https://vecvel.com)
`;
}

/**
 * The app's own terms of service from the database, or a generated default.
 */
export function getAppTermsOfService(
  app: Item,
  siteSettings: Record<string, string> = {},
): string {
  if (app.termsOfService && app.termsOfService.trim().length > 0) {
    return app.termsOfService.trim();
  }

  const brand = siteSettings.site_name || APP_NAME;
  const supportEmail =
    app.supportEmail || siteSettings.support_email || SUPPORT_EMAIL;
  const platformLabel =
    formatPlatformList(app.platforms) || "all supported platforms";

  const updatedDate = app.updatedAt
    ? new Date(app.updatedAt).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : new Date().toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      });

  return `## Terms of Service for ${app.title}

Last updated: ${updatedDate}

Please read these Terms of Service ("Terms") carefully before using **${app.title}** on ${platformLabel}, operated and published by **${brand}**.

---

### 1. Acceptance of Terms
By installing, downloading, accessing, or using **${app.title}**, you agree to be bound by these Terms and our Privacy Policy. If you do not agree with any part of these Terms, you must immediately uninstall and discontinue using the application.

---

### 2. End User License Agreement (EULA)
Subject to your compliance with these Terms, **${brand}** grants you a non-exclusive, non-transferable, revocable, limited license to download, install, and execute **${app.title}** solely for your personal, non-commercial use on compatible devices owned or controlled by you.

#### Restrictions:
You shall not:
- Decompile, reverse engineer, disassemble, decrypt, or attempt to derive source code from ${app.title}.
- Rent, lease, lend, sell, sublicense, distribute, or host the software for unauthorized third parties.
- Use ${app.title} in any manner that violates local, national, or international regulations.
- Interfere with or disrupt the normal operation, integrity, or security of the application.

---

### 3. Intellectual Property Rights
All intellectual property rights, trademarks, brand assets, source code, UI designs, graphics, and algorithms embodied within **${app.title}** remain the exclusive property of **${brand}** and its licensors. These Terms do not grant you ownership rights of any kind in the application.

---

### 4. Updates & Availability
We actively maintain and enhance our applications. From time to time, we may release updates, patches, or modifications. Certain features may be updated or deprecated without prior notice. You are encouraged to keep your application updated to ensure optimal performance and security.

---

### 5. Disclaimer of Warranties
**${app.title}** is provided on an **"AS IS"** and **"AS AVAILABLE"** basis without warranties of any kind, whether express, implied, statutory, or otherwise. To the fullest extent permitted by law, ${brand} disclaims all warranties, including but not limited to merchantability, fitness for a particular purpose, and non-infringement.

---

### 6. Limitation of Liability
In no event shall **${brand}**, its directors, developers, or affiliates be liable for any indirect, incidental, special, consequential, or punitive damages, including loss of profits, loss of data, device failure, or operational interruptions resulting from your use of or inability to use ${app.title}.

---

### 7. Support & Communication
For assistance, bug reports, or legal inquiries related to **${app.title}**, please reach out via our dedicated channels:

- **Online Support Form:** [Submit an Enquiry](${itemPath(app)}/support)
- **Direct Support:** [${supportEmail}](mailto:${supportEmail})
- **Publisher:** ${brand}
`;
}
