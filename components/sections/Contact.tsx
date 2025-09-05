"use client";

import { motion } from "framer-motion";

export default function Contact() {
  return (
    <section id="contact" className="mx-auto max-w-6xl px-6 py-20">
      <div className="grid items-stretch gap-8 md:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="rounded-2xl border border-foreground/10 bg-gradient-to-b from-background/60 to-background/30 p-8 shadow-sm backdrop-blur"
        >
          <h2 className="text-2xl font-semibold">Get in touch</h2>
          <p className="mt-2 text-sm text-foreground/70">
            Have questions? Send us a message and we’ll get back within 1–2
            business days.
          </p>

          <form
            className="mt-6 space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              alert("Thanks! This is a demo form.");
            }}
          >
            <div>
              <label className="text-xs text-foreground/60">Name</label>
              <input
                className="mt-1 w-full rounded-lg border border-foreground/10 bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/40"
                placeholder="Your name"
                required
              />
            </div>
            <div>
              <label className="text-xs text-foreground/60">Email</label>
              <input
                type="email"
                className="mt-1 w-full rounded-lg border border-foreground/10 bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/40"
                placeholder="you@example.com"
                required
              />
            </div>
            <div>
              <label className="text-xs text-foreground/60">Message</label>
              <textarea
                rows={4}
                className="mt-1 w-full rounded-lg border border-foreground/10 bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/40"
                placeholder="How can we help?"
                required
              />
            </div>
            <button
              type="submit"
              className="rounded-full bg-gradient-to-r from-purple-600 to-sky-600 px-6 py-2 text-sm text-white shadow-sm"
            >
              Send message
            </button>
          </form>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="rounded-2xl border border-foreground/10 bg-gradient-to-br from-purple-600/10 via-background/60 to-sky-600/10 p-1 shadow-sm"
        >
          <div className="rounded-2xl bg-background/70 p-8 backdrop-blur">
            <h3 className="text-lg font-medium">Visit us</h3>
            <p className="mt-2 text-sm text-foreground/70">
              Wayfinder HQ, Bengaluru, India
            </p>
            <div className="mt-6 grid grid-cols-2 gap-4 text-sm text-foreground/80">
              <div>
                <p className="text-foreground/60">Email</p>
                <p>support@wayfinder.app</p>
              </div>
              <div>
                <p className="text-foreground/60">Phone</p>
                <p>+91 99999 99999</p>
              </div>
              <div>
                <p className="text-foreground/60">Hours</p>
                <p>Mon–Fri, 9am–6pm IST</p>
              </div>
              <div>
                <p className="text-foreground/60">Social</p>
                <div className="mt-1 flex gap-3 text-foreground/70">
                  <span>Twitter</span>
                  <span>Instagram</span>
                  <span>LinkedIn</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
