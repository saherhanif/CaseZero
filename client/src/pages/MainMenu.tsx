import { motion } from "motion/react";
import {Fingerprint, Play, FolderOpen, History, Settings} from "lucide-react";

import MenuButton from "../components/MenuButton";

function MainMenu() {
  return (
    <main className="relative min-h-screen bg-zinc-950 text-white overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-r from-black via-zinc-950 to-red-950/30" />

      {/* Decorative fingerprint */}
      <div className="absolute right-0 top-1/2 -translate-y-1/2 opacity-5">
        <Fingerprint size={600} strokeWidth={0.5} />
      </div>

      {/* Main content */}
      <motion.div
        initial={{ opacity: 0, x: -30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 1 }}
        className="relative z-10 min-h-screen flex flex-col justify-center px-8 md:px-24"
      >

        <div className="flex items-center gap-3 text-red-600 mb-6">
          <Fingerprint size={25} />

          <span className="text-xs tracking-[0.3em] uppercase">
            Criminal Investigation Division
          </span>
        </div>

        <h1 className="text-7xl md:text-9xl font-black tracking-tight">
          CASE<span className="text-red-600">ZERO</span>
        </h1>

        <p className="mt-4 text-zinc-400 tracking-widest text-sm">
          EVERYONE HAS SECRETS. ONLY ONE IS GUILTY.
        </p>

        <div className="w-20 h-0.5 bg-red-600 my-8" />

        {/* Menu buttons */}
        <div className="flex flex-col gap-3 w-full max-w-xs">

          <MenuButton
            label="New Investigation"
            icon={Play}
            to="/new-game"
          />

          <MenuButton
            label="Continue Investigation"
            icon={FolderOpen}
            disabled
          />

          <MenuButton
            label="Case Archives"
            icon={History}
            disabled
          />

          <MenuButton
            label="Settings"
            icon={Settings}
            disabled
          />

        </div>
      </motion.div>

      {/* Footer */}
      <footer className="absolute bottom-6 left-8 right-8 flex justify-between text-xs tracking-widest text-zinc-600">
        <span>CASEZERO © 2026</span>
        <span>VERSION 0.1.0</span>
      </footer>

    </main>
  );
}

export default MainMenu;