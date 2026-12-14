import Image from "next/image";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";

import type { Locale } from "@/lib/i18n/segments";

import { FORM_LINKS } from "../about-and-join/form-links";
import { LanguageSwitcher } from "./language-switcher";
import { LocaleUnavailableNotice } from "./locale-unavailable-notice";
import { MobileMenu } from "./mobile-menu";
import {
  headerNavigationFor,
  navigationFor,
  SHELL_COPY,
  SOCIAL_LINKS,
} from "./navigation";
import styles from "./site-shell.module.css";
import { SocialIcon } from "./social-icon";
import { Wordmark } from "./wordmark";

type SiteShellProps = {
  readonly children: ReactNode;
  readonly locale: Locale;
};

type WordmarkLinkProps = {
  readonly homeLabel: string;
  readonly locale: Locale;
};

function WordmarkLink({ homeLabel, locale }: WordmarkLinkProps) {
  return (
    <Link
      aria-label={homeLabel}
      className={styles["wordmark-link"]}
      href={`/${locale}/`}
    >
      <Wordmark className={styles.wordmark} />
    </Link>
  );
}

export function SiteShell({ children, locale }: SiteShellProps) {
  const copy = SHELL_COPY[locale];
  const header = headerNavigationFor(locale);
  const everything = navigationFor(locale);

  return (
    <div className={styles.shell} lang={locale}>
      <a className={styles["skip-link"]} href="#main-content">
        {copy.skipToContent}
      </a>

      <header className={styles.header}>
        <div className={styles["header-inner"]}>
          <WordmarkLink homeLabel={copy.homeLabel} locale={locale} />

          <nav
            aria-label={copy.primaryNavigationLabel}
            className={styles["primary-navigation"]}
          >
            <ul className={styles["navigation-list"]}>
              {header.primary.map((item) => (
                <li key={item.section}>
                  <Link href={item.href}>{item.label}</Link>
                </li>
              ))}
              <li className={styles.apart}>
                <Link href={header.alumni.href}>{header.alumni.label}</Link>
              </li>
            </ul>
          </nav>

          <div className={styles["header-end"]}>
            <LanguageSwitcher copy={copy} locale={locale} />
            <Link className={styles["join-link"]} href={header.join.href}>
              {header.join.label}
            </Link>
            <MobileMenu closeLabel={copy.closeMenuLabel} label={copy.menuLabel}>
              <ul className={styles["menu-list"]}>
                {everything.map((item) => (
                  <li key={item.section}>
                    <a href={item.href}>{item.label}</a>
                  </li>
                ))}
              </ul>
            </MobileMenu>
          </div>
        </div>
      </header>

      <main className={styles.main} id="main-content" tabIndex={-1}>
        <Suspense fallback={null}>
          <LocaleUnavailableNotice message={copy.unavailableNotice} />
        </Suspense>
        {children}
      </main>

      <footer className={styles.footer}>
        <div className={styles["footer-inner"]}>
          <div className={styles["footer-brand"]}>
            <WordmarkLink homeLabel={copy.homeLabel} locale={locale} />
            <p className={styles["footer-title"]} lang="en">
              {copy.footerDescription}
            </p>
            <p className={styles["footer-statement"]}>{copy.footerStatement}</p>
          </div>

          <nav aria-label={copy.footerNavigationLabel} className={styles["footer-column"]}>
            <h2>{copy.exploreHeading}</h2>
            <ul>
              {everything.map((item) => (
                <li key={item.section}>
                  <Link href={item.href}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className={styles["footer-column"]}>
            <h2>{copy.connectHeading}</h2>
            <ul>
              <li>
                <a href={FORM_LINKS.join} rel="noreferrer" target="_blank">
                  {copy.joinAction}
                  <span className={styles["visually-hidden"]}> ({copy.opensInNewTab})</span>
                </a>
              </li>
              <li>
                <a href={FORM_LINKS.connect} rel="noreferrer" target="_blank">
                  {copy.partnerAction}
                  <span className={styles["visually-hidden"]}> ({copy.opensInNewTab})</span>
                </a>
              </li>
            </ul>
          </div>

          <div className={styles["footer-column"]}>
            <h2>{copy.followHeading}</h2>
            <ul className={styles.social}>
              {SOCIAL_LINKS.map((link) => (
                <li key={link.name}>
                  <a href={link.href} rel="noreferrer" target="_blank">
                    {"mark" in link ? (
                      <Image
                        alt=""
                        aria-hidden="true"
                        className={styles["social-mark"]}
                        height={28}
                        src={link.mark}
                        unoptimized
                        width={28}
                      />
                    ) : (
                      <SocialIcon name={link.platform} />
                    )}
                    <span lang="en">{link.name}</span>
                    <span className={styles["visually-hidden"]}> ({copy.opensInNewTab})</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className={styles["footer-base"]}>
          <p>{copy.since}</p>
          <span aria-hidden="true" className={styles["footer-mark"]} />
        </div>
      </footer>
    </div>
  );
}
