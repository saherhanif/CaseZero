import { Link } from "react-router-dom";
import { motion } from "motion/react";
import type { LucideIcon } from "lucide-react";

interface MenuButtonProps {
  label: string;
  to?: string;
  icon: LucideIcon;
  disabled?: boolean;
}

function MenuButton({
  label,
  to = "/",
  icon: Icon,
  disabled = false
}: MenuButtonProps) {
  const content = (
    <>
      <Icon size={20} />
      <span>{label}</span>
    </>
  );

  const className = `
    flex items-center gap-4 w-full px-6 py-4
    border border-zinc-800 text-left uppercase
    tracking-widest text-sm font-medium
    transition-colors duration-300
    ${
      disabled
        ? "opacity-30 cursor-not-allowed"
        : "hover:border-red-600 hover:bg-red-950/40"
    }
  `;

  return (
    <motion.div
      whileHover={disabled ? {} : { x: 8 }}
      whileTap={disabled ? {} : { scale: 0.98 }}
    >
      {disabled ? (
        <button disabled className={className}>
          {content}
        </button>
      ) : (
        <Link to={to} className={className}>
          {content}
        </Link>
      )}
    </motion.div>
  );
}

export default MenuButton;