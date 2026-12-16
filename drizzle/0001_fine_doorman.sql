ALTER TABLE "site_settings" ADD COLUMN "hero_eyebrow_text" varchar(150) DEFAULT 'Full-Stack Engineer & Creative Developer';--> statement-breakpoint
ALTER TABLE "site_settings" ADD COLUMN "hero_eyebrow_dot_color" varchar(7) DEFAULT '#ccff00';--> statement-breakpoint
ALTER TABLE "site_settings" ADD COLUMN "hero_headline_line1" varchar(200) DEFAULT 'Engineered by';--> statement-breakpoint
ALTER TABLE "site_settings" ADD COLUMN "hero_headline_highlight1" varchar(100) DEFAULT 'logic';--> statement-breakpoint
ALTER TABLE "site_settings" ADD COLUMN "hero_headline_line2" varchar(200) DEFAULT 'Crafted for';--> statement-breakpoint
ALTER TABLE "site_settings" ADD COLUMN "hero_headline_highlight2" varchar(100) DEFAULT 'humans';--> statement-breakpoint
ALTER TABLE "site_settings" ADD COLUMN "hero_centerpiece_url" varchar(500);--> statement-breakpoint
ALTER TABLE "site_settings" ADD COLUMN "hero_centerpiece_type" varchar(20) DEFAULT 'auto';--> statement-breakpoint
ALTER TABLE "site_settings" ADD COLUMN "hero_centerpiece_alt" varchar(200) DEFAULT 'Interactive centerpiece';--> statement-breakpoint
ALTER TABLE "site_settings" ADD COLUMN "hero_subcopy_line1" varchar(200) DEFAULT 'Building performant, accessible web experiences';--> statement-breakpoint
ALTER TABLE "site_settings" ADD COLUMN "hero_subcopy_line2" varchar(200) DEFAULT 'with modern tech & thoughtful design';--> statement-breakpoint
ALTER TABLE "site_settings" ADD COLUMN "marquee_items" jsonb DEFAULT '["Java","Spring Boot","Next.js","PostgreSQL","GSAP","TypeScript","React","Tailwind CSS","Docker","AWS","Neon","Vercel"]'::jsonb;