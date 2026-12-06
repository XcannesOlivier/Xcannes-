'use client';

import { useEffect, useState } from 'react';
import DemoCurrencyStatement from '../statements/DemoCurrencyStatement';
import DemoGlobalStatement from '../statements/DemoGlobalStatement';
import { useModalTransition } from '@/hooks/useModalTransition';

export default function DemoWalletDashboardStatementModals({
  augmentedTokens,
  wallet,
  walletDisplayLabel,
  noticeVariant,
  previewGlobalMovements,
  previewCurrencyTransactions,
  usdRates,
  highlightTransactionId,
  showGlobalStatement,
  setShowGlobalStatement,
  showCurrencyStatement,
  setShowCurrencyStatement,
  selectedStatementToken,
  setSelectedStatementToken,
  statementBalance,
  statementTotalBalanceUsd,
  globalStatementTokens,
}) {
  const [closingCurrencyToken, setClosingCurrencyToken] = useState(null);
  const effectiveCurrencyToken = selectedStatementToken || closingCurrencyToken;
  const globalTransition = useModalTransition(showGlobalStatement);
  const currencyTransition = useModalTransition(Boolean(showCurrencyStatement && selectedStatementToken));

  useEffect(() => {
    if (showCurrencyStatement && selectedStatementToken) {
      setClosingCurrencyToken(selectedStatementToken);
    } else if (!currencyTransition.shouldRender && closingCurrencyToken) {
      setClosingCurrencyToken(null);
      if (selectedStatementToken === closingCurrencyToken) setSelectedStatementToken(null);
    }
  }, [
    closingCurrencyToken,
    currencyTransition.shouldRender,
    selectedStatementToken,
    setSelectedStatementToken,
    showCurrencyStatement,
  ]);

  return (
    <>
      {globalTransition.shouldRender ? (
        <DemoGlobalStatement
          tokens={globalStatementTokens || augmentedTokens}
          walletAddress={wallet}
          walletLabelOverride={walletDisplayLabel}
          noticeVariant={noticeVariant}
          usdRates={usdRates}
          totalBalanceOverride={statementTotalBalanceUsd}
          movements={previewGlobalMovements}
          isClosing={globalTransition.isClosing}
          onClose={() => setShowGlobalStatement(false)}
        />
      ) : null}
      {currencyTransition.shouldRender && effectiveCurrencyToken ? (
        <DemoCurrencyStatement
          currency={effectiveCurrencyToken.currency}
          balance={statementBalance ?? Number(effectiveCurrencyToken.value || 0)}
          walletAddress={wallet}
          walletLabelOverride={walletDisplayLabel}
          noticeVariant={noticeVariant}
          usdRates={usdRates}
          transactions={previewCurrencyTransactions}
          highlightTransactionId={highlightTransactionId}
          isClosing={currencyTransition.isClosing}
          onClose={() => setShowCurrencyStatement(false)}
        />
      ) : null}
    </>
  );
}
