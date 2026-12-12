"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import styles from "./site-shell.module.css";

type MobileMenuProps = {
  readonly children: ReactNode;
  readonly closeLabel: string;
  readonly label: string;
};

/**
 * The phone menu is a native <details>, so it opens without JavaScript. The only
 * script here closes it after a navigation: keying on the path remounts it closed.
 */
export function MobileMenu({ children, closeLabel, label }: MobileMenuProps) {
  const pathname = usePathname();

  return (
    <details className={styles.menu} key={pathname}>
      <summary className={styles["menu-button"]}>
        <span className={styles["menu-open-label"]}>{label}</span>
        <span className={styles["menu-close-label"]}>{closeLabel}</span>
      </summary>
      <div className={styles["menu-panel"]}>{children}</div>
    </details>
  );
}
