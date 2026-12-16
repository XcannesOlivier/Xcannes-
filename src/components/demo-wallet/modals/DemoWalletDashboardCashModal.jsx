'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { useTranslation } from 'next-i18next';
import { useModalTransition } from '@/hooks/useModalTransition';
import { useDemoWalletPortal } from '../components/DemoWalletPortal';
import useDemoVisibleFrame from '../hooks/useDemoVisibleFrame';
import DemoCashChoice from './DemoCashChoice';
import DemoCashOperation from './DemoCashOperation';
import useDemoWalletSheetSwipe from './useDemoWalletSheetSwipe';
import styles from './DemoCash.module.css';

export default function DemoWalletDashboardCashModal({
  open,
  onClose,
  cashModalTab,
  setCashModalTab,
  walletLabel,
  availableTokens,
  availableUsd,
  rlusdPerUnitRates,
  selectLabelRightByCurrency,
  selectIconByCurrency,
  onDemoBuy,
  onDemoSell,
}) {
  const titleId = useId();
  const { t } = useTranslation('common');
  const renderPortal = useDemoWalletPortal();
  const scrollRef = useRef(null);
  const [overlay, setOverlay] = useState(null);
  const { shouldRender, isClosing } = useModalTransition(open);
  const isChoice = cashModalTab === 'choice';
  const stablecoin = cashModalTab === 'stableBuy' || cashModalTab === 'stableSell';
  const swipe = useDemoWalletSheetSwipe({
    open,
    isClosing,
    onClose,
    scrollRef,
    blocked: Boolean(overlay),
    fullPanelSwipe: true,
    variant: isChoice ? undefined : stablecoin ? 'stablecoin' : 'bank',
  });
  useDemoVisibleFrame(swipe.surfaceProps.ref, open && shouldRender && isChoice);
  useEffect(() => {
    if (!open) setOverlay(null);
  }, [open]);

  if (!shouldRender) return null;

  const title = isChoice ? t('ui_funds_manage_title', 'Gérer vos fonds') : undefined;
  const label = walletLabel?.trim() || 'XCANNES';

  return renderPortal(
    <>
      <div {...swipe.backdropProps} />
      <section
        {...swipe.surfaceProps}
        {...swipe.listProps}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        aria-labelledby={isChoice ? undefined : titleId}
        className={`fixed z-[10001] flex flex-col overflow-hidden pointer-events-auto ${styles.panel} ${isChoice ? `inset-x-0 ${styles.choicePanel}` : 'inset-0'} ${swipe.panelAnimation}`}
        onClick={event => event.stopPropagation()}
      >
        {swipe.controls}
        {isChoice ? (
          <DemoCashChoice
            open={open}
            walletLabel={label}
            onChoose={setCashModalTab}
            handleProps={swipe.handleProps}
            scrollRef={scrollRef}
            scrollProps={swipe.scrollProps}
          />
        ) : (
          <DemoCashOperation
            key={cashModalTab}
            open={open}
            view={cashModalTab}
            titleId={titleId}
            panelRef={swipe.surfaceProps.ref}
            handleProps={swipe.handleProps}
            scrollRef={scrollRef}
            scrollProps={swipe.scrollProps}
            overlay={overlay}
            setOverlay={setOverlay}
            walletLabel={label}
            availableTokens={availableTokens}
            availableUsd={availableUsd}
            rates={rlusdPerUnitRates}
            balances={selectLabelRightByCurrency}
            icons={selectIconByCurrency}
            onSubmit={cashModalTab === 'sell' || cashModalTab === 'stableBuy' ? onDemoSell : onDemoBuy}
            onClose={onClose}
          />
        )}
      </section>
    </>,
  );
}
