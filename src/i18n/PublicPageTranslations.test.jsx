import React from "react";
import { renderToString } from "react-dom/server";
import { appWithTranslation, useTranslation } from "next-i18next";
import { expect, it } from "vitest";
import nextI18NextConfig from "../../next-i18next.config";
import PublicPageTranslations from "./PublicPageTranslations";

function SignInLabel() {
  const { t } = useTranslation("common");
  return <span>{t("nav_sign_in", "Se connecter")}</span>;
}

it("renders the serialized public catalog even when the server has an older bundle", () => {
  const App = appWithTranslation(function App({ pageProps }) {
    const translations = pageProps._nextI18Next;
    return pageProps.publicPage ? (
      <PublicPageTranslations translations={translations}>
        <SignInLabel />
      </PublicPageTranslations>
    ) : (
      <SignInLabel />
    );
  }, nextI18NextConfig);

  function render(common, publicPage) {
    const pageProps = {
      publicPage,
      _nextI18Next: {
        initialLocale: "en",
        initialI18nStore: { en: { common } },
        ns: ["common"],
      },
    };
    return renderToString(<App pageProps={pageProps} />);
  }

  expect(render({}, false)).toBe("<span>Se connecter</span>");
  expect(render({ nav_sign_in: "Sign in" }, true)).toBe("<span>Sign in</span>");
});
