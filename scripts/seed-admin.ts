import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import {
  APP_DESCRIPTION,
  APP_NAME,
  APP_SUB_TAGLINE,
  APP_TAGLINE,
  SUPPORT_EMAIL,
  WEB_URL,
} from "../src/data/constants";
import { db, pool } from "../src/db/client";
import { adminUsers, pagesContent, siteSettings } from "../src/db/schema";

async function seed() {
  console.log("🌱 Starting database seeding...");

  try {
    // Admin user
    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD;
    if (!adminEmail || !adminPassword) {
      throw new Error(
        "Set ADMIN_EMAIL and ADMIN_PASSWORD in .env before seeding.",
      );
    }

    const existingAdmin = await db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.email, adminEmail))
      .limit(1);

    if (existingAdmin.length === 0) {
      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(adminPassword, salt);

      await db.insert(adminUsers).values({
        email: adminEmail,
        passwordHash,
        name: "Vecvel Superadmin",
        role: "superadmin",
      });
      console.log(`✅ Seeded admin user: ${adminEmail}`);
    } else {
      console.log(`ℹ️ Admin user ${adminEmail} already exists`);
    }

    // Default site settings
    const defaultSettings = [
      {
        key: "site_name",
        value: APP_NAME,
        description: "Application / Brand Name",
      },
      {
        key: "site_tagline",
        value: APP_TAGLINE,
        description: "Primary Tagline",
      },
      {
        key: "site_sub_tagline",
        value: APP_SUB_TAGLINE,
        description: "Secondary Tagline",
      },
      {
        key: "site_description",
        value: APP_DESCRIPTION,
        description: "Default Meta Description",
      },
      {
        key: "support_email",
        value: SUPPORT_EMAIL,
        description: "Primary Support Email",
      },
      { key: "web_url", value: WEB_URL, description: "Production Website URL" },
      {
        key: "social_x",
        value: "https://x.com/vecvelhq",
        description: "X / Twitter Profile",
      },
      {
        key: "social_github",
        value: "https://github.com/vecvel",
        description: "GitHub Profile",
      },
      {
        key: "play_store_url",
        value: "https://play.google.com/store/apps/dev?id=vecvel",
        description: "Google Play Developer Page",
      },
      {
        key: "app_store_url",
        value: "https://apps.apple.com/developer/vecvel",
        description: "Apple App Store Page",
      },
      {
        key: "announcement_enabled",
        value: "false",
        description: "Enable global top announcement bar",
      },
      {
        key: "announcement_text",
        value: "Welcome to Vecvel - explore our new privacy-first tools!",
        description: "Announcement bar content",
      },
      // Home page dynamic texts
      {
        key: "home_badge_text",
        value: "For Everyone",
        description: "Badge tag in Hero section",
      },
      {
        key: "home_trust_heading",
        value: "We Build for You.",
        description: "Trust section main heading",
      },
      {
        key: "home_trust_heading_highlight",
        value: "Everywhere.",
        description: "Trust section highlighted text",
      },
      {
        key: "home_trust_description",
        value:
          "At Vecvel, we are committed to making clean, useful apps and games that anyone can use easily, anywhere. Whether you are on Web, Android, iOS, or Desktop, we have got you covered.",
        description: "Trust section description",
      },
      {
        key: "home_features_list",
        value:
          "Intuitive & easy to use.;Privacy-focused approach.;Optimized & lightweight applications.",
        description: "Checklist features (semicolon separated)",
      },
      {
        key: "home_promo_tag",
        value: "Available Now",
        description: "Promo card uppercase tag",
      },
      {
        key: "home_promo_title",
        value: "Vecvel for Everyone",
        description: "Promo card title",
      },
      {
        key: "home_promo_description",
        value: "Explore our collection of apps and games today.",
        description: "Promo card description",
      },
      // Contact page dynamic texts
      {
        key: "contact_intro_title",
        value: "Get in Touch",
        description: "Contact page main title",
      },
      {
        key: "contact_intro_description",
        value:
          "Have a question, feedback, or an app suggestion? We'd love to hear from you. Drop us a message below or reach out via our direct channels.",
        description: "Contact page intro text",
      },
      {
        key: "contact_collab_title",
        value: "Collaborations & Inquiries",
        description: "Partnership card title",
      },
      {
        key: "contact_collab_description",
        value:
          "Interested in partnerships, cross-promotions, or enterprise integrations? Drop a note or reach us directly at support@vecvel.com.",
        description: "Partnership card text",
      },
      // Platform listing pages dynamic subtitles
      {
        key: "android_page_subtitle",
        value: "Explore our collection of secure Android apps and games.",
        description: "Subtitle on Android page",
      },
      {
        key: "ios_page_subtitle",
        value:
          "Explore our collection of beautiful, high-performance iOS apps and games.",
        description: "Subtitle on iOS page",
      },
      {
        key: "desktop_page_subtitle",
        value:
          "Explore our collection of secure, reliable desktop apps and games.",
        description: "Subtitle on Desktop page",
      },
      {
        key: "web_page_subtitle",
        value: "Explore our collection of clean, useful Web apps and games.",
        description: "Subtitle on Web page",
      },
    ];

    for (const setting of defaultSettings) {
      const existing = await db
        .select()
        .from(siteSettings)
        .where(eq(siteSettings.key, setting.key))
        .limit(1);

      if (existing.length === 0) {
        await db.insert(siteSettings).values(setting);
      } else {
        await db
          .update(siteSettings)
          .set({ description: setting.description, updatedAt: new Date() })
          .where(eq(siteSettings.key, setting.key));
      }
    }
    console.log(
      `✅ Seeded / updated site settings (${defaultSettings.length} entries)`,
    );

    // Default CMS pages
    const defaultPages = [
      {
        slug: "about",
        title: "About Vecvel",
        description:
          "Learn about Vecvel mission, privacy principles, and vision.",
        content: `Vecvel is a growing collection of optimized, secure, and easy-to-use apps and games. From utility tools and lifestyle guides to creation tools, generators, and games, we build simple, secure software for everyone. We build to help you manage, track, learn, improve your lifestyle, boost your productivity, and have fun.`,
        metadata: {
          values: [
            {
              title: "Privacy First",
              description:
                "Your data stays yours. Our apps do the work right on your device, so your files never leave your control.",
              icon: "Shield",
              color: "text-green-500",
              highlightColorClass: "bg-green-500",
            },
            {
              title: "Highly Optimized",
              description:
                "Optimized for speed and efficiency, ensuring you get your results in seconds without any lag.",
              icon: "Zap",
              color: "text-amber-500",
              highlightColorClass: "bg-amber-500",
            },
            {
              title: "Seamless",
              description:
                "Built to work smoothly and effortlessly, so you can get things done without friction or interruptions.",
              icon: "InfinityIcon",
              color: "text-blue-500",
              highlightColorClass: "bg-blue-500",
            },
            {
              title: "Built for Everyone",
              description:
                "We build clean, helpful apps that anyone can start using immediately, on any device.",
              icon: "Heart",
              color: "text-red-500",
              highlightColorClass: "bg-red-500",
            },
          ],
          vision: {
            heading: "Our Vision",
            paragraphs: [
              "Vecvel was started to build clean, privacy-focused apps and games that respect your time and your data. We want to make simple, reliable applications and games that work perfectly across all your devices.",
              "Whether you are managing, tracking, creating, learning, using utility tools, improving your lifestyle, increasing productivity, or enjoying a quick game, Vecvel builds clean, simple, secure and reliable apps and games designed for you.",
            ],
          },
        },
      },
      {
        slug: "privacy",
        title: "Privacy Policy",
        description:
          "Vecvel Privacy Policy - We do not sell your personal data.",
        content: `## 1. Introduction
At **Vecvel**, accessible from **https://vecvel.com**, one of our main priorities is the privacy of our visitors. This Privacy Policy document contains types of information that is collected and recorded by Vecvel and how we use it. If you have additional questions or require more information about our Privacy Policy, do not hesitate to contact us.

## 2. Local Processing
Most of the apps, games, and features on Vecvel operate entirely within your device. This means that your files, images, and data are processed locally on your device and are **never uploaded to our servers** without your explicit action. This applies to our offline-capable features, local bookkeeping utilities, and local-first databases.

## 3. Log Files
Vecvel follows a standard procedure of using log files. These files log visitors when they visit websites. All hosting companies do this as a part of hosting services' analytics. The information collected by log files includes internet protocol (IP) addresses, browser type, Internet Service Provider (ISP), date and time stamp, referring/exit pages, and possibly the number of clicks. These are not linked to any information that is personally identifiable.

## 4. Cookies and Web Beacons
Like any other website, Vecvel uses 'cookies'. These cookies are used to store information including visitors' preferences, and the pages on the website that the visitor accessed or visited. The information is used to optimize the users' experience by customizing our web page content based on visitors' browser type and/or other information.

## 5. Advertising Partners
Some of advertisers on our site may use cookies and web beacons. Each of our advertising partners has their own Privacy Policy for their policies on user data. To make it easier, we link to their Privacy Policies where applicable.

## 6. Data Security
We take the security of your data seriously. Since the majority of our apps and games process data locally, we significantly reduce the risk of data breaches. For any data that is transmitted, we use industry-standard encryption protocols (HTTPS) to ensure its safety.

## 7. Contact Us
If you have any questions about this Privacy Policy, please contact us at: **support@vecvel.com**.`,
        metadata: { effectiveDate: "2026-03-11" },
      },
      {
        slug: "terms",
        title: "Terms of Service",
        description: "Vecvel Terms of Service and user agreement.",
        content: `## 1. Agreement to Terms
By accessing our website at **https://vecvel.com**, you are agreeing to be bound by these terms of service, all applicable laws and regulations, and agree that you are responsible for compliance with any applicable local laws. If you do not agree with any of these terms, you are prohibited from using or accessing this site.

## 2. Use License
Permission is granted to temporarily use the apps, games, and services on Vecvel for personal, non-commercial transitory viewing only. This is the grant of a license, not a transfer of title, and under this license you may not:
- Modify or copy the materials (except where intended by the app's functionality).
- Attempt to decompile or reverse engineer any software contained on Vecvel.
- Remove any copyright or other proprietary notations from the materials.
- Transfer the materials to another person or "mirror" the materials on any other server.

## 3. Disclaimer
The apps and games on Vecvel are provided on an 'as is' basis. Vecvel makes no warranties, expressed or implied, and hereby disclaims and negates all other warranties including, without limitation, implied warranties or conditions of merchantability, fitness for a particular purpose, or non-infringement of intellectual property or other violation of rights.

## 4. Limitations
In no event shall Vecvel or its suppliers be liable for any damages (including, without limitation, damages for loss of data or profit, or due to business interruption) arising out of the use or inability to use the apps and games on Vecvel, even if Vecvel or an authorized representative has been notified orally or in writing of the possibility of such damage.

## 5. Data and Privacy
While we strive to process all data locally on your device, you are responsible for the content you process using our apps and games. You must ensure that you have the necessary rights to any data or files you process on our platform.

## 6. Accuracy of Materials
The materials appearing on Vecvel could include technical, typographical, or photographic errors. Vecvel does not warrant that any of the materials on its website are accurate, complete, or current. Vecvel may make changes to the materials contained on its website at any time without notice.

## 7. Governing Law
These terms and conditions are governed by and construed in accordance with the laws and you irrevocably submit to the exclusive jurisdiction of the courts in that State or location.`,
        metadata: { effectiveDate: "2026-03-11" },
      },
      {
        slug: "contact",
        title: "Contact Us",
        description: "Get in touch with the Vecvel team.",
        content: `Have questions, suggestions, or feedback? Send us a message or email support@vecvel.com. We respond to all inquiries promptly.`,
        metadata: { email: SUPPORT_EMAIL },
      },
    ];

    for (const page of defaultPages) {
      const existing = await db
        .select()
        .from(pagesContent)
        .where(eq(pagesContent.slug, page.slug))
        .limit(1);

      if (existing.length === 0) {
        await db.insert(pagesContent).values(page);
      } else {
        await db
          .update(pagesContent)
          .set({
            title: page.title,
            description: page.description,
            content: page.content,
            metadata: page.metadata,
            updatedAt: new Date(),
          })
          .where(eq(pagesContent.slug, page.slug));
      }
    }
    console.log(`✅ Seeded / updated CMS pages (${defaultPages.length} pages)`);

    // Apps and games live only in the database; add them from the admin panel.

    console.log("🎉 Seeding completed successfully!");
  } catch (error) {
    console.error("❌ Seeding failed:", error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

seed();
