"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";

interface PageHeaderProps {
  eyebrow?: ReactNode;
  title: ReactNode;
  aside?: ReactNode;
  children?: ReactNode;
}

/** Editorial page title: small eyebrow, large serif headline, optional right-hand actions. */
export function PageHeader({ eyebrow, title, aside, children }: PageHeaderProps) {
  return (
    <header className="flex flex-col gap-5 pt-8 pb-6 md:pt-14 md:pb-10">
      <div className="flex items-end justify-between gap-6">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          {eyebrow && <p className="eyebrow text-muted mb-3">{eyebrow}</p>}
          <h1 className="font-serif text-[2.75rem] leading-[0.95] tracking-[-0.01em] md:text-7xl">{title}</h1>
        </motion.div>
        {aside && <div className="hidden shrink-0 md:block">{aside}</div>}
      </div>
      {children}
    </header>
  );
}
