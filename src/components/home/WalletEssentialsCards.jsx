import { useEffect, useRef, useState } from "react";
import { useTranslation } from "next-i18next";
import WalletExplanationModal from "./WalletExplanationModal";
import styles from "./WalletEssentialsCards.module.css";
import { getWalletProductCopy } from "./walletProductCopy";

export default function WalletEssentialsCards({ variant = "home", onDiscover, onOpenDemo, className = "" }) {
  const { t, i18n } = useTranslation("common");
  const { invitationTitle, invitationDescription } = getWalletProductCopy(i18n.language);
  const [activeActionKey, setActiveActionKey] = useState(null);
  const isCompact = variant === "compare";
  
  // États pour l'animation au scroll des cartes (desktop uniquement)
  const [visibleCardIndices, setVisibleCardIndices] = useState(new Set());
  const cardRefsMap = useRef(new Map());

  const actions = [
    {
      key: "statements",
      title: t("home_v2_essentials_1_title", "Suivre"),
      desc: t(
        "home_v2_essentials_1_desc",
        "Suivez les mouvements, par devise ou globalement."
      ),
      modalLayout: {
        intro: t(
          "home_v2_essentials_1_modal_intro",
          "Deux vues complémentaires pour suivre vos opérations : globale et par devise."
        ),
        flows: [
          {
            key: "global",
            tabLabel: t(
              "home_v2_essentials_1_modal_flow_1_tab",
              "Vue globale"
            ),
            title: t(
              "home_v2_essentials_1_modal_flow_1_title",
              "Parcours 1 · Relevé global"
            ),
            intro: t(
              "home_v2_essentials_1_modal_flow_1_intro",
              "Une vue d’ensemble des soldes et de toutes vos devises."
            ),
            steps: [
              {
                title: t(
                  "home_v2_essentials_1_modal_flow_1_step_1_title",
                  "Ouvrir le relevé"
                ),
                desc: t(
                  "home_v2_essentials_1_modal_flow_1_step_1_desc",
                  "Depuis votre wallet, cliquez sur Relevés pour accéder à la vue globale."
                ),
              },
              {
                title: t(
                  "home_v2_essentials_1_modal_flow_1_step_2_title",
                  "Voir les balances"
                ),
                desc: t(
                  "home_v2_essentials_1_modal_flow_1_step_2_desc",
                  "Le solde total et chaque devise apparaissent au même endroit."
                ),
                details: [
                  t(
                    "home_v2_essentials_1_modal_flow_1_step_2_detail_1",
                    "Solde total"
                  ),
                  t(
                    "home_v2_essentials_1_modal_flow_1_step_2_detail_2",
                    "Balances par devise"
                  ),
                  t(
                    "home_v2_essentials_1_modal_flow_1_step_2_detail_3",
                    "Accès rapide aux lignes"
                  ),
                ],
              },
              {
                title: t(
                  "home_v2_essentials_1_modal_flow_1_step_3_title",
                  "Exporter ou partager"
                ),
                desc: t(
                  "home_v2_essentials_1_modal_flow_1_step_3_desc",
                  "Téléchargez un PDF/CSV ou partagez le hash du relevé."
                ),
                details: [
                  t(
                    "home_v2_essentials_1_modal_flow_1_step_3_detail_1",
                    "Export PDF / CSV"
                  ),
                  t(
                    "home_v2_essentials_1_modal_flow_1_step_3_detail_2",
                    "Hash du document"
                  ),
                ],
              },
            ],
          },
          {
            key: "currency",
            tabLabel: t(
              "home_v2_essentials_1_modal_flow_2_tab",
              "Par devise"
            ),
            title: t(
              "home_v2_essentials_1_modal_flow_2_title",
              "Parcours 2 · Relevé par devise"
            ),
            intro: t(
              "home_v2_essentials_1_modal_flow_2_intro",
              "Suivez les débits, crédits et conversions d’une devise."
            ),
            steps: [
              {
                title: t(
                  "home_v2_essentials_1_modal_flow_2_step_1_title",
                  "Choisir la devise"
                ),
                desc: t(
                  "home_v2_essentials_1_modal_flow_2_step_1_desc",
                  "Sélectionnez la ligne de compte depuis vos balances."
                ),
              },
              {
                title: t(
                  "home_v2_essentials_1_modal_flow_2_step_2_title",
                  "Filtrer les opérations"
                ),
                desc: t(
                  "home_v2_essentials_1_modal_flow_2_step_2_desc",
                  "Affinez l’affichage par type d’opération."
                ),
                details: [
                  t(
                    "home_v2_essentials_1_modal_flow_2_step_2_detail_1",
                    "Tous"
                  ),
                  t(
                    "home_v2_essentials_1_modal_flow_2_step_2_detail_2",
                    "Crédits"
                  ),
                  t(
                    "home_v2_essentials_1_modal_flow_2_step_2_detail_3",
                    "Débits"
                  ),
                  t(
                    "home_v2_essentials_1_modal_flow_2_step_2_detail_4",
                    "Conversions"
                  ),
                ],
              },
              {
                title: t(
                  "home_v2_essentials_1_modal_flow_2_step_3_title",
                  "Lire la chronologie"
                ),
                desc: t(
                  "home_v2_essentials_1_modal_flow_2_step_3_desc",
                  "Le solde et les opérations s’affichent par mois, avec un solde après chaque mouvement."
                ),
              },
            ],
          },
        ],
        note: t(
          "home_v2_essentials_1_modal_note",
          "Les relevés sont reconstruits depuis l’historique XRPL et reflètent la période et le filtre actifs."
        ),
      },
      orderClassName: "hidden",
      iconClassName:
        "text-white/70 bg-white/[0.04] group-hover:bg-white/[0.07]",
      borderHoverClassName: "group-hover:border-white/15",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
          <path
            d="M7 3h10a2 2 0 0 1 2 2v16l-3-2-2 2-2-2-2 2-3-2V5a2 2 0 0 1 2-2Z"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M9 7h6M9 11h6M9 15h4"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
          />
        </svg>
      ),
    },
    {
      key: "pay",
      title: t("home_v2_essentials_2_title", "Envoyer"),
      desc: t(
        "home_v2_essentials_2_desc",
        "Payer (QR/code) ou envoyer à une adresse."
      ),
      modalLayout: {
        intro: t(
          "home_v2_essentials_2_modal_intro",
          "Deux parcours clairs pour envoyer des fonds depuis le wallet."
        ),
        flows: [
          {
            key: "simple_send",
            tabLabel: t(
              "home_v2_essentials_2_modal_flow_2_tab",
              "Envoyer"
            ),
            title: t(
              "home_v2_essentials_2_modal_flow_2_title",
              "Parcours 1 · Envoyer"
            ),
            intro: t(
              "home_v2_essentials_2_modal_flow_2_intro",
              "Envoyez des fonds sans demande préalable, en renseignant vous-même le destinataire."
            ),
            steps: [
              {
                title: t(
                  "home_v2_essentials_2_modal_flow_2_step_1_title",
                  "Choisir le destinataire"
                ),
                desc: t(
                  "home_v2_essentials_2_modal_flow_2_step_1_desc",
                  "Définissez le wallet du destinataire en :"
                ),
                details: [
                  t(
                    "home_v2_essentials_2_modal_flow_2_step_1_detail_1",
                    "Scannant un QR code s’il est en face de vous"
                  ),
                  t(
                    "home_v2_essentials_2_modal_flow_2_step_1_detail_2",
                    "Collant une adresse reçue par message, e-mail ou SMS"
                  ),
                  t(
                    "home_v2_essentials_2_modal_flow_2_step_1_detail_3",
                    "Ou sélectionnant une adresse enregistrée dans votre liste de wallets"
                  ),
                ],
              },
              {
                title: t(
                  "home_v2_essentials_2_modal_flow_2_step_2_title",
                  "Indiquer le paiement"
                ),
                desc: t(
                  "home_v2_essentials_2_modal_flow_2_step_2_desc",
                  "Renseignez :"
                ),
                details: [
                  t(
                    "home_v2_essentials_2_modal_flow_2_step_2_detail_1",
                    "La devise"
                  ),
                  t(
                    "home_v2_essentials_2_modal_flow_2_step_2_detail_2",
                    "Le montant"
                  ),
                ],
              },
              {
                title: t(
                  "home_v2_essentials_2_modal_flow_2_step_3_title",
                  "Vérifier et confirmer"
                ),
                desc: t(
                  "home_v2_essentials_2_modal_flow_2_step_3_desc",
                  "Vérifiez les informations affichées, puis confirmez l’envoi."
                ),
              },
              {
                title: t(
                  "home_v2_essentials_2_modal_flow_2_step_4_title",
                  "Confirmer la transaction"
                ),
                desc: t(
                  "home_v2_essentials_2_modal_flow_2_step_4_desc",
                  "Chaque transaction nécessite une validation explicite afin de garantir sécurité et contrôle."
                ),
              },
            ],
          },
          {
            key: "pay_request",
            tabLabel: t(
              "home_v2_essentials_2_modal_flow_1_tab",
              "Payer"
            ),
            title: t(
              "home_v2_essentials_2_modal_flow_1_title",
              "Parcours 2 · Payer"
            ),
            intro: t(
              "home_v2_essentials_2_modal_flow_1_intro",
              "Réglez facilement une demande de paiement déjà préparée par le destinataire."
            ),
            steps: [
              {
                title: t(
                  "home_v2_essentials_2_modal_flow_1_step_1_title",
                  "Recevoir la demande"
                ),
                desc: t(
                  "home_v2_essentials_2_modal_flow_1_step_1_desc",
                  "Le destinataire vous envoie une demande contenant le montant, la devise, son wallet."
                ),
                note: t(
                  "home_v2_essentials_2_modal_flow_1_step_1_note",
                  "Elle peut être reçue par message, e-mail, SMS, ou présentée en face à face via un QR code."
                ),
              },
              {
                title: t(
                  "home_v2_essentials_2_modal_flow_1_step_2_title",
                  "Charger la demande"
                ),
                desc: t(
                  "home_v2_essentials_2_modal_flow_1_step_2_desc",
                  "Depuis votre wallet, importez la demande en :"
                ),
                details: [
                  t(
                    "home_v2_essentials_2_modal_flow_1_step_2_detail_1",
                    "Scannant le QR code"
                  ),
                  t(
                    "home_v2_essentials_2_modal_flow_1_step_2_detail_2",
                    "Chargeant une image du QR"
                  ),
                  t(
                    "home_v2_essentials_2_modal_flow_1_step_2_detail_3",
                    "Ou collant le code reçu"
                  ),
                ],
              },
              {
                title: t(
                  "home_v2_essentials_2_modal_flow_1_step_3_title",
                  "Vérifier et confirmer"
                ),
                desc: t(
                  "home_v2_essentials_2_modal_flow_1_step_3_desc",
                  "Les informations s’affichent automatiquement. Vérifiez-les, puis confirmez la transaction."
                ),
                note: t(
                  "home_v2_essentials_2_modal_flow_1_step_3_note",
                  "Chaque paiement nécessite une validation explicite pour garantir sécurité et contrôle."
                ),
              },
            ],
          },
        ],
        note: "",
      },
      orderClassName: "order-1 lg:order-2",
      iconClassName:
        "text-[#5FC9F8] bg-[rgba(56,189,248,0.14)] group-hover:bg-[rgba(56,189,248,0.2)]",
      borderHoverClassName: "group-hover:border-white/15",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
          <path
            d="M7 17l10-10"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
          />
          <path
            d="M10 7h7v7"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ),
    },
    {
      key: "receive_request",
      title: t("home_v2_essentials_5_title", "Recevoir"),
      desc: t(
        "home_v2_essentials_5_desc",
        "Recevoir des fonds ou créer une demande."
      ),
      modalLayout: {
        intro: t(
          "home_v2_essentials_5_modal_intro",
          "Deux parcours complémentaires pour recevoir des fonds ou demander un paiement."
        ),
        flows: [
          {
            key: "receive",
            tabLabel: t(
              "home_v2_essentials_5_modal_flow_1_tab",
              "Recevoir"
            ),
            title: t(
              "home_v2_essentials_5_modal_flow_1_title",
              "Parcours 1 · Recevoir"
            ),
            intro: t(
              "home_v2_essentials_5_modal_flow_1_intro",
              "Partagez votre adresse pour que l'on vous envoie des fonds directement."
            ),
            steps: [
              {
                title: t(
                  "home_v2_essentials_5_modal_flow_1_step_1_title",
                  "Afficher votre adresse"
                ),
                desc: t(
                  "home_v2_essentials_5_modal_flow_1_step_1_desc",
                  "Votre wallet génère automatiquement une adresse de réception et un QR code prêt à être partagé."
                ),
                details: [
                  t(
                    "home_v2_essentials_5_modal_flow_1_step_1_detail_1",
                    "Copier l’adresse"
                  ),
                  t(
                    "home_v2_essentials_5_modal_flow_1_step_1_detail_2",
                    "Afficher le QR code"
                  ),
                ],
              },
              {
                title: t(
                  "home_v2_essentials_5_modal_flow_1_step_2_title",
                  "Partager avec le payeur"
                ),
                desc: t(
                  "home_v2_essentials_5_modal_flow_1_step_2_desc",
                  "Transmettez votre adresse ou votre QR :"
                ),
                details: [
                  t(
                    "home_v2_essentials_5_modal_flow_1_step_2_detail_1",
                    "Par message, e-mail ou SMS"
                  ),
                  t(
                    "home_v2_essentials_5_modal_flow_1_step_2_detail_2",
                    "En face à face, en laissant le payeur scanner le QR"
                  ),
                ],
              },
              {
                title: t(
                  "home_v2_essentials_5_modal_flow_1_step_3_title",
                  "Recevoir et suivre"
                ),
                desc: t(
                  "home_v2_essentials_5_modal_flow_1_step_3_desc",
                  "Le paiement apparaît dans votre wallet dès réception."
                ),
                note: t(
                  "home_v2_essentials_5_modal_flow_1_step_3_note",
                  "Chaque transaction est visible et traçable dans vos relevés."
                ),
              },
            ],
          },
          {
            key: "request",
            tabLabel: t(
              "home_v2_essentials_5_modal_flow_2_tab",
              "Demander"
            ),
            title: t(
              "home_v2_essentials_5_modal_flow_2_title",
              "Parcours 2 · Demande de paiement"
            ),
            intro: t(
              "home_v2_essentials_5_modal_flow_2_intro",
              "Créez une demande avec montant et devise, puis partagez-la."
            ),
            steps: [
              {
                title: t(
                  "home_v2_essentials_5_modal_flow_2_step_1_title",
                  "Créer la demande"
                ),
                desc: t(
                  "home_v2_essentials_5_modal_flow_2_step_1_desc",
                  "Saisissez le montant, la devise et un libellé optionnel."
                ),
                details: [
                  t(
                    "home_v2_essentials_5_modal_flow_2_step_1_detail_1",
                    "Montant exact"
                  ),
                  t(
                    "home_v2_essentials_5_modal_flow_2_step_1_detail_2",
                    "Devise demandée"
                  ),
                  t(
                    "home_v2_essentials_5_modal_flow_2_step_1_detail_3",
                    "Mémo ou libellé (optionnel)"
                  ),
                ],
              },
              {
                title: t(
                  "home_v2_essentials_5_modal_flow_2_step_2_title",
                  "Générer le code"
                ),
                desc: t(
                  "home_v2_essentials_5_modal_flow_2_step_2_desc",
                  "XCANNES crée un QR et un code de demande."
                ),
                details: [
                  t(
                    "home_v2_essentials_5_modal_flow_2_step_2_detail_1",
                    "QR à scanner"
                  ),
                  t(
                    "home_v2_essentials_5_modal_flow_2_step_2_detail_2",
                    "Code à copier/coller"
                  ),
                ],
              },
              {
                title: t(
                  "home_v2_essentials_5_modal_flow_2_step_3_title",
                  "Partager et suivre"
                ),
                desc: t(
                  "home_v2_essentials_5_modal_flow_2_step_3_desc",
                  "Envoyez la demande au payeur et suivez le règlement dans votre wallet."
                ),
                note: t(
                  "home_v2_essentials_5_modal_flow_2_step_3_note",
                  "Le payeur valide explicitement la transaction avant l’envoi."
                ),
              },
            ],
          },
        ],
        note: "",
      },
      orderClassName: "order-2 lg:order-4",
      iconClassName:
        "text-white/70 bg-white/[0.04] group-hover:bg-white/[0.07]",
      borderHoverClassName: "group-hover:border-white/15",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
          <line
            x1="12"
            y1="5"
            x2="12"
            y2="19"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
          />
          <polyline
            points="19 12 12 19 5 12"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ),
    },
    {
      key: "convert_lines_mobile",
      title: t("home_v2_essentials_convert_lines_title", "Convertir"),
      desc: t(
        "home_v2_essentials_convert_lines_desc",
        "Convertissez, suivez et gérez vos opérations."
      ),
      modalLayout: {
        intro: t(
          "home_v2_essentials_convert_lines_modal_intro",
          "Convertir une devise, suivre vos opérations ou gérer vos lignes."
        ),
        flows: [
          {
            key: "convert",
            tabLabel: t("home_v2_essentials_3_modal_flow_1_tab", "Conversion"),
            title: t(
              "home_v2_essentials_3_modal_flow_1_title",
              "Parcours · Conversion"
            ),
            intro: t(
              "home_v2_essentials_3_modal_flow_1_intro",
              "Convertissez entre devises en voyant le taux avant validation."
            ),
            steps: [
              {
                title: t(
                  "home_v2_essentials_3_modal_flow_1_step_1_title",
                  "Choisir les devises"
                ),
                desc: t(
                  "home_v2_essentials_3_modal_flow_1_step_1_desc",
                  "Sélectionnez la devise de départ et la devise d’arrivée."
                ),
                details: [
                  t(
                    "home_v2_essentials_3_modal_flow_1_step_1_detail_1",
                    "Devise de départ"
                  ),
                  t(
                    "home_v2_essentials_3_modal_flow_1_step_1_detail_2",
                    "Devise d’arrivée"
                  ),
                ],
              },
              {
                title: t(
                  "home_v2_essentials_3_modal_flow_1_step_2_title",
                  "Saisir le montant"
                ),
                desc: t(
                  "home_v2_essentials_3_modal_flow_1_step_2_desc",
                  "Indiquez le montant à convertir."
                ),
              },
              {
                title: t(
                  "home_v2_essentials_3_modal_flow_1_step_3_title",
                  "Vérifier l’aperçu"
                ),
                desc: t(
                  "home_v2_essentials_3_modal_flow_1_step_3_desc",
                  "Le taux, le montant reçu et les frais éventuels s’affichent avant confirmation."
                ),
              },
            ],
            note: t(
              "home_v2_essentials_3_modal_flow_1_note",
              "Selon la paire, la conversion utilise le marché XRPL (XRP/RLUSD) ou une réallocation interne en RLUSD."
            ),
          },
          {
            key: "lines",
            tabLabel: t(
              "home_v2_essentials_lines_modal_flow_1_tab",
              "Lignes de comptes"
            ),
            title: t(
              "home_v2_essentials_lines_modal_flow_1_title",
              "Parcours · Lignes de comptes"
            ),
            intro: t(
              "home_v2_essentials_lines_modal_flow_1_intro",
              "Une ligne de compte est une devise locale activée dans votre wallet, prête à être utilisée pour les paiements, conversions et réceptions."
            ),
            steps: [
              {
                title: t(
                  "home_v2_essentials_lines_modal_flow_1_step_1_title",
                  "Activer une devise"
                ),
                desc: t(
                  "home_v2_essentials_lines_modal_flow_1_step_1_desc",
                  "Choisissez une devise locale et activez la ligne correspondante."
                ),
                details: [
                  t(
                    "home_v2_essentials_lines_modal_flow_1_step_1_detail_1",
                    "Activation on-chain"
                  ),
                  t(
                    "home_v2_essentials_lines_modal_flow_1_step_1_detail_2",
                    "Devise disponible immédiatement"
                  ),
                ],
                note: t(
                  "home_v2_essentials_lines_modal_flow_1_step_1_note_free_f5",
                  "L’activation est gratuite (hors frais réseau XRPL)."
                ),
              },
              {
                title: t(
                  "home_v2_essentials_lines_modal_flow_1_step_2_title",
                  "Utiliser la ligne"
                ),
                desc: t(
                  "home_v2_essentials_lines_modal_flow_1_step_2_desc",
                  "Une fois activée, la ligne est prête à l’emploi :"
                ),
                details: [
                  t(
                    "home_v2_essentials_lines_modal_flow_1_step_2_detail_1",
                    "Payer ou recevoir dans cette devise"
                  ),
                  t(
                    "home_v2_essentials_lines_modal_flow_1_step_2_detail_2",
                    "Effectuer des conversions"
                  ),
                  t(
                    "home_v2_essentials_lines_modal_flow_1_step_2_detail_3",
                    "Le solde s’affiche automatiquement selon le taux en vigueur"
                  ),
                ],
              },
              {
                title: t(
                  "home_v2_essentials_lines_modal_flow_1_step_3_title",
                  "Gérer ou fermer"
                ),
                desc: t(
                  "home_v2_essentials_lines_modal_flow_1_step_3_desc",
                  "Vous pouvez gérer votre ligne à tout moment. La désactivation est possible uniquement si le solde est à zéro."
                ),
                note: t(
                  "home_v2_essentials_lines_modal_flow_1_step_3_note_free_f5",
                  "La désactivation est également gratuite (hors frais réseau XRPL)."
                ),
              },
            ],
          },
          {
            key: "global",
            tabLabel: t(
              "home_v2_essentials_1_modal_flow_1_tab",
              "Vue globale"
            ),
            title: t(
              "home_v2_essentials_1_modal_flow_1_title",
              "Parcours 1 · Relevé global"
            ),
            intro: t(
              "home_v2_essentials_1_modal_flow_1_intro",
              "Une vue d’ensemble des soldes et de toutes vos devises."
            ),
            steps: [
              {
                title: t(
                  "home_v2_essentials_1_modal_flow_1_step_1_title",
                  "Ouvrir le relevé"
                ),
                desc: t(
                  "home_v2_essentials_1_modal_flow_1_step_1_desc",
                  "Depuis votre wallet, cliquez sur Relevés pour accéder à la vue globale."
                ),
              },
              {
                title: t(
                  "home_v2_essentials_1_modal_flow_1_step_2_title",
                  "Voir les balances"
                ),
                desc: t(
                  "home_v2_essentials_1_modal_flow_1_step_2_desc",
                  "Le solde total et chaque devise apparaissent au même endroit."
                ),
                details: [
                  t(
                    "home_v2_essentials_1_modal_flow_1_step_2_detail_1",
                    "Solde total"
                  ),
                  t(
                    "home_v2_essentials_1_modal_flow_1_step_2_detail_2",
                    "Balances par devise"
                  ),
                  t(
                    "home_v2_essentials_1_modal_flow_1_step_2_detail_3",
                    "Accès rapide aux lignes"
                  ),
                ],
              },
              {
                title: t(
                  "home_v2_essentials_1_modal_flow_1_step_3_title",
                  "Exporter ou partager"
                ),
                desc: t(
                  "home_v2_essentials_1_modal_flow_1_step_3_desc",
                  "Téléchargez un PDF/CSV ou partagez le hash du relevé."
                ),
                details: [
                  t(
                    "home_v2_essentials_1_modal_flow_1_step_3_detail_1",
                    "Export PDF / CSV"
                  ),
                  t(
                    "home_v2_essentials_1_modal_flow_1_step_3_detail_2",
                    "Hash du document"
                  ),
                ],
              },
            ],
          },
          {
            key: "currency",
            tabLabel: t(
              "home_v2_essentials_1_modal_flow_2_tab",
              "Par devise"
            ),
            title: t(
              "home_v2_essentials_1_modal_flow_2_title",
              "Parcours 2 · Relevé par devise"
            ),
            intro: t(
              "home_v2_essentials_1_modal_flow_2_intro",
              "Suivez les débits, crédits et conversions d’une devise."
            ),
            steps: [
              {
                title: t(
                  "home_v2_essentials_1_modal_flow_2_step_1_title",
                  "Choisir la devise"
                ),
                desc: t(
                  "home_v2_essentials_1_modal_flow_2_step_1_desc",
                  "Sélectionnez la ligne de compte depuis vos balances."
                ),
              },
              {
                title: t(
                  "home_v2_essentials_1_modal_flow_2_step_2_title",
                  "Filtrer les opérations"
                ),
                desc: t(
                  "home_v2_essentials_1_modal_flow_2_step_2_desc",
                  "Affinez l’affichage par type d’opération."
                ),
                details: [
                  t(
                    "home_v2_essentials_1_modal_flow_2_step_2_detail_1",
                    "Tous"
                  ),
                  t(
                    "home_v2_essentials_1_modal_flow_2_step_2_detail_2",
                    "Crédits"
                  ),
                  t(
                    "home_v2_essentials_1_modal_flow_2_step_2_detail_3",
                    "Débits"
                  ),
                  t(
                    "home_v2_essentials_1_modal_flow_2_step_2_detail_4",
                    "Conversions"
                  ),
                ],
              },
              {
                title: t(
                  "home_v2_essentials_1_modal_flow_2_step_3_title",
                  "Lire la chronologie"
                ),
                desc: t(
                  "home_v2_essentials_1_modal_flow_2_step_3_desc",
                  "Le solde et les opérations s’affichent par mois, avec un solde après chaque mouvement."
                ),
              },
            ],
          },
          {
            key: "config",
            tabLabel: t("home_v2_essentials_6_title", "Paramètres"),
            title: t(
              "home_v2_essentials_6_modal_title",
              "Parcours · Configurer"
            ),
            intro: t(
              "home_v2_essentials_6_desc",
              "Mise en place simple, fonctionnement clair."
            ),
            steps: [
              {
                desc: t(
                  "home_v2_essentials_6_modal_point_1",
                  "Paramètres simples, guidés pas à pas."
                ),
              },
              {
                desc: t(
                  "home_v2_essentials_6_modal_point_2",
                  "Fonctionnement transparent, règles claires."
                ),
              },
              {
                desc: t(
                  "home_v2_essentials_6_modal_point_3",
                  "Notifications et sécurité configurables."
                ),
              },
            ],
          },
        ],
        note: "",
      },
      orderClassName: "hidden",
      iconClassName:
        "text-[#06B6D4] bg-[rgba(6,182,212,0.08)] group-hover:bg-[rgba(6,182,212,0.14)]",
      borderHoverClassName: "group-hover:border-white/15",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
          <polyline
            points="17 1 21 5 17 9"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M3 11V9a4 4 0 0 1 4-4h14"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <polyline
            points="7 23 3 19 7 15"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M21 13v2a4 4 0 0 1-4 4H3"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ),
    },
    {
      key: "convert",
      title: t("home_v2_essentials_3_title", "Convertir"),
      desc: t(
        "home_v2_essentials_3_desc",
        "Convertissez une devise et suivez vos opérations."
      ),
      modalLayout: {
        intro: t(
          "home_v2_essentials_3_modal_intro",
          "Deux vues : convertir une devise ou suivre vos opérations."
        ),
        flows: [
          {
            key: "convert",
            tabLabel: t("home_v2_essentials_3_modal_flow_1_tab", "Conversion"),
            title: t(
              "home_v2_essentials_3_modal_flow_1_title",
              "Parcours · Conversion"
            ),
            intro: t(
              "home_v2_essentials_3_modal_flow_1_intro",
              "Choisissez la devise de départ et la devise d’arrivée, puis validez."
            ),
            steps: [
              {
                title: t(
                  "home_v2_essentials_3_modal_flow_1_step_1_title",
                  "Choisir les devises"
                ),
                desc: t(
                  "home_v2_essentials_3_modal_flow_1_step_1_desc",
                  "Sélectionnez la devise de départ et la devise d’arrivée."
                ),
                details: [
                  t(
                    "home_v2_essentials_3_modal_flow_1_step_1_detail_1",
                    "Devise de départ"
                  ),
                  t(
                    "home_v2_essentials_3_modal_flow_1_step_1_detail_2",
                    "Devise d’arrivée"
                  ),
                ],
              },
              {
                title: t(
                  "home_v2_essentials_3_modal_flow_1_step_2_title",
                  "Saisir le montant"
                ),
                desc: t(
                  "home_v2_essentials_3_modal_flow_1_step_2_desc",
                  "Indiquez le montant à convertir."
                ),
              },
              {
                title: t(
                  "home_v2_essentials_3_modal_flow_1_step_3_title",
                  "Vérifier l’aperçu"
                ),
                desc: t(
                  "home_v2_essentials_3_modal_flow_1_step_3_desc",
                  "Le taux, le montant reçu et les frais éventuels s’affichent avant confirmation."
                ),
              },
            ],
            note: t(
              "home_v2_essentials_3_modal_flow_1_note",
              "Selon la paire, la conversion utilise le marché XRPL (XRP/RLUSD) ou une réallocation interne en RLUSD."
            ),
          },
          {
            key: "global",
            tabLabel: t(
              "home_v2_essentials_1_modal_flow_1_tab",
              "Vue globale"
            ),
            title: t(
              "home_v2_essentials_1_modal_flow_1_title",
              "Parcours 1 · Relevé global"
            ),
            intro: t(
              "home_v2_essentials_1_modal_flow_1_intro",
              "Une vue d’ensemble des soldes et de toutes vos devises."
            ),
            steps: [
              {
                title: t(
                  "home_v2_essentials_1_modal_flow_1_step_1_title",
                  "Ouvrir le relevé"
                ),
                desc: t(
                  "home_v2_essentials_1_modal_flow_1_step_1_desc",
                  "Depuis votre wallet, cliquez sur Relevés pour accéder à la vue globale."
                ),
              },
              {
                title: t(
                  "home_v2_essentials_1_modal_flow_1_step_2_title",
                  "Voir les balances"
                ),
                desc: t(
                  "home_v2_essentials_1_modal_flow_1_step_2_desc",
                  "Le solde total et chaque devise apparaissent au même endroit."
                ),
                details: [
                  t(
                    "home_v2_essentials_1_modal_flow_1_step_2_detail_1",
                    "Solde total"
                  ),
                  t(
                    "home_v2_essentials_1_modal_flow_1_step_2_detail_2",
                    "Balances par devise"
                  ),
                  t(
                    "home_v2_essentials_1_modal_flow_1_step_2_detail_3",
                    "Accès rapide aux lignes"
                  ),
                ],
              },
              {
                title: t(
                  "home_v2_essentials_1_modal_flow_1_step_3_title",
                  "Exporter ou partager"
                ),
                desc: t(
                  "home_v2_essentials_1_modal_flow_1_step_3_desc",
                  "Téléchargez un PDF/CSV ou partagez le hash du relevé."
                ),
                details: [
                  t(
                    "home_v2_essentials_1_modal_flow_1_step_3_detail_1",
                    "Export PDF / CSV"
                  ),
                  t(
                    "home_v2_essentials_1_modal_flow_1_step_3_detail_2",
                    "Hash du document"
                  ),
                ],
              },
            ],
          },
          {
            key: "currency",
            tabLabel: t(
              "home_v2_essentials_1_modal_flow_2_tab",
              "Par devise"
            ),
            title: t(
              "home_v2_essentials_1_modal_flow_2_title",
              "Parcours 2 · Relevé par devise"
            ),
            intro: t(
              "home_v2_essentials_1_modal_flow_2_intro",
              "Suivez les débits, crédits et conversions d’une devise."
            ),
            steps: [
              {
                title: t(
                  "home_v2_essentials_1_modal_flow_2_step_1_title",
                  "Choisir la devise"
                ),
                desc: t(
                  "home_v2_essentials_1_modal_flow_2_step_1_desc",
                  "Sélectionnez la ligne de compte depuis vos balances."
                ),
              },
              {
                title: t(
                  "home_v2_essentials_1_modal_flow_2_step_2_title",
                  "Filtrer les opérations"
                ),
                desc: t(
                  "home_v2_essentials_1_modal_flow_2_step_2_desc",
                  "Affinez l’affichage par type d’opération."
                ),
                details: [
                  t(
                    "home_v2_essentials_1_modal_flow_2_step_2_detail_1",
                    "Tous"
                  ),
                  t(
                    "home_v2_essentials_1_modal_flow_2_step_2_detail_2",
                    "Crédits"
                  ),
                  t(
                    "home_v2_essentials_1_modal_flow_2_step_2_detail_3",
                    "Débits"
                  ),
                  t(
                    "home_v2_essentials_1_modal_flow_2_step_2_detail_4",
                    "Conversions"
                  ),
                ],
              },
              {
                title: t(
                  "home_v2_essentials_1_modal_flow_2_step_3_title",
                  "Lire la chronologie"
                ),
                desc: t(
                  "home_v2_essentials_1_modal_flow_2_step_3_desc",
                  "Le solde et les opérations s’affichent par mois, avec un solde après chaque mouvement."
                ),
              },
            ],
          },
        ],
        note: t(
          "home_v2_essentials_1_modal_note",
          "Les relevés sont reconstruits depuis l’historique XRPL et reflètent la période et le filtre actifs."
        ),
      },
      orderClassName: "order-3 lg:order-5",
      iconClassName:
        "text-[#06B6D4] bg-[rgba(6,182,212,0.08)] group-hover:bg-[rgba(6,182,212,0.14)]",
      borderHoverClassName: "group-hover:border-white/15",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
          <polyline
            points="17 1 21 5 17 9"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M3 11V9a4 4 0 0 1 4-4h14"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <polyline
            points="7 23 3 19 7 15"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M21 13v2a4 4 0 0 1-4 4H3"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ),
    },
    {
      key: "config",
      title: t("home_v2_essentials_6_title", "Paramètres"),
      desc: t(
        "home_v2_essentials_6_desc",
        "Mise en place simple, fonctionnement clair."
      ),
      modalPoints: [
        t(
          "home_v2_essentials_6_modal_point_1",
          "Paramètres simples, guidés pas à pas."
        ),
        t(
          "home_v2_essentials_6_modal_point_2",
          "Fonctionnement transparent, règles claires."
        ),
        t(
          "home_v2_essentials_6_modal_point_3",
          "Notifications et sécurité configurables."
        ),
      ],
      orderClassName: "hidden",
      iconClassName:
        "text-[#8B5CF6] bg-[rgba(139,92,246,0.08)] group-hover:bg-[rgba(139,92,246,0.14)]",
      borderHoverClassName: "group-hover:border-white/15",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
          <path
            d="M4 7h10M18 7h2"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
          />
          <path
            d="M14 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z"
            stroke="currentColor"
            strokeWidth="1.25"
          />
          <path
            d="M4 17h6M14 17h6"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
          />
          <path
            d="M14 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z"
            stroke="currentColor"
            strokeWidth="1.25"
          />
        </svg>
      ),
    },
    {
      key: "buy",
      title: t("home_v2_essentials_4_title", "Acheter / Vendre"),
      desc: t(
        "home_v2_essentials_4_desc",
        "Accès fiat selon la disponibilité du pays."
      ),
      modalLayout: {
        intro: t(
          "home_v2_essentials_4_modal_intro",
          "Deux parcours simples pour acheter ou vendre des cryptos via un prestataire de paiement intégré."
        ),
        flows: [
          {
            key: "buy",
            tabLabel: t(
              "home_v2_essentials_4_modal_flow_1_tab",
              "Acheter"
            ),
            title: t(
              "home_v2_essentials_4_modal_flow_1_title",
              "Parcours 1 · Acheter"
            ),
            intro: t(
              "home_v2_essentials_4_modal_flow_1_intro",
              "Achetez des cryptos avec carte ou virement selon disponibilité."
            ),
            steps: [
              {
                title: t(
                  "home_v2_essentials_4_modal_flow_1_step_1_title",
                  "Choisir la crypto et la devise"
                ),
                desc: t(
                  "home_v2_essentials_4_modal_flow_1_step_1_desc",
                  "Sélectionnez :"
                ),
                details: [
                  t(
                    "home_v2_essentials_4_modal_flow_1_step_1_detail_1",
                    "la crypto"
                  ),
                  t(
                    "home_v2_essentials_4_modal_flow_1_step_1_detail_2",
                    "la devise de paiement"
                  ),
                  t(
                    "home_v2_essentials_4_modal_flow_1_step_1_detail_3",
                    "le montant"
                  ),
                ],
              },
              {
                title: t(
                  "home_v2_essentials_4_modal_flow_1_step_2_title",
                  "Finaliser le paiement"
                ),
                desc: t(
                  "home_v2_essentials_4_modal_flow_1_step_2_desc",
                  "Vous êtes redirigé vers l’interface sécurisée du prestataire de paiement pour finaliser l’achat."
                ),
              },
              {
                title: t(
                  "home_v2_essentials_4_modal_flow_1_step_3_title",
                  "Réception dans le wallet"
                ),
                desc: t(
                  "home_v2_essentials_4_modal_flow_1_step_3_desc",
                  "Après validation, la crypto est envoyée directement sur votre wallet."
                ),
              },
            ],
          },
          {
            key: "sell",
            tabLabel: t(
              "home_v2_essentials_4_modal_flow_2_tab",
              "Vendre"
            ),
            title: t(
              "home_v2_essentials_4_modal_flow_2_title",
              "Parcours 2 · Vendre"
            ),
            intro: t(
              "home_v2_essentials_4_modal_flow_2_intro",
              "Vendez vos cryptos et recevez des fonds via un partenaire de paiement, selon les devises et options disponibles."
            ),
            steps: [
              {
                title: t(
                  "home_v2_essentials_4_modal_flow_2_step_1_title",
                  "Choisir la crypto et le montant"
                ),
                desc: t(
                  "home_v2_essentials_4_modal_flow_2_step_1_desc",
                  "Sélectionnez :"
                ),
                details: [
                  t(
                    "home_v2_essentials_4_modal_flow_2_step_1_detail_1",
                    "la crypto (ou une ligne locale)"
                  ),
                  t(
                    "home_v2_essentials_4_modal_flow_2_step_1_detail_2",
                    "le montant à vendre"
                  ),
                ],
              },
              {
                title: t(
                  "home_v2_essentials_4_modal_flow_2_step_2_title",
                  "Finaliser la vente"
                ),
                desc: t(
                  "home_v2_essentials_4_modal_flow_2_step_2_desc",
                  "Vous êtes redirigé vers l’interface sécurisée du prestataire de paiement pour renseigner les informations nécessaires et confirmer l’opération."
                ),
              },
              {
                title: t(
                  "home_v2_essentials_4_modal_flow_2_step_3_title",
                  "Recevoir les fonds"
                ),
                desc: t(
                  "home_v2_essentials_4_modal_flow_2_step_3_desc",
                  "Après validation, les fonds sont transférés vers votre compte bancaire, selon les devises et modes de paiement proposés par le prestataire."
                ),
              },
            ],
          },
        ],
        note: t(
          "home_v2_essentials_4_modal_note",
          "Le service est opéré par un prestataire tiers. La disponibilité, les devises prises en charge, les frais et les montants minimums dépendent du pays et du mode de paiement, et sont toujours affichés avant validation."
        ),
      },
      orderClassName: "order-4 lg:order-6",
      iconClassName:
        "text-[#8B5CF6] bg-[rgba(139,92,246,0.08)] group-hover:bg-[rgba(139,92,246,0.14)]",
      borderHoverClassName: "group-hover:border-white/15",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
          <rect
            x="1"
            y="4"
            width="22"
            height="16"
            rx="2"
            ry="2"
            stroke="currentColor"
            strokeWidth="1.25"
          />
          <line
            x1="1"
            y1="10"
            x2="23"
            y2="10"
            stroke="currentColor"
            strokeWidth="1.25"
          />
        </svg>
      ),
    },
    {
      key: "lines",
      title: t("home_v2_essentials_lines_title", "Paramètres & gestion"),
      desc: t(
        "home_v2_essentials_lines_desc",
        "Gérez vos devises locales et vos paramètres."
      ),
      modalLayout: {
        intro: t(
          "home_v2_essentials_lines_modal_intro",
          ""
        ),
        flows: [
          {
            key: "lines",
            tabLabel: t(
              "home_v2_essentials_lines_modal_flow_1_tab",
              "Lignes de comptes"
            ),
            title: t(
              "home_v2_essentials_lines_modal_flow_1_title",
              "Parcours · Lignes de comptes"
            ),
            intro: t(
              "home_v2_essentials_lines_modal_flow_1_intro",
              "Une ligne de compte est une devise locale activée dans votre wallet, prête à être utilisée pour les paiements, conversions et réceptions."
            ),
            steps: [
              {
                title: t(
                  "home_v2_essentials_lines_modal_flow_1_step_1_title",
                  "Activer une devise"
                ),
                desc: t(
                  "home_v2_essentials_lines_modal_flow_1_step_1_desc",
                  "Choisissez une devise locale et activez la ligne correspondante."
                ),
                details: [
                  t(
                    "home_v2_essentials_lines_modal_flow_1_step_1_detail_1",
                    "Activation on-chain"
                  ),
                  t(
                    "home_v2_essentials_lines_modal_flow_1_step_1_detail_2",
                    "Devise disponible immédiatement"
                  ),
                ],
                note: t(
                  "home_v2_essentials_lines_modal_flow_1_step_1_note_free_f5",
                  "L’activation est gratuite (hors frais réseau XRPL)."
                ),
              },
              {
                title: t(
                  "home_v2_essentials_lines_modal_flow_1_step_2_title",
                  "Utiliser la ligne"
                ),
                desc: t(
                  "home_v2_essentials_lines_modal_flow_1_step_2_desc",
                  "Une fois activée, la ligne est prête à l’emploi :"
                ),
                details: [
                  t(
                    "home_v2_essentials_lines_modal_flow_1_step_2_detail_1",
                    "Payer ou recevoir dans cette devise"
                  ),
                  t(
                    "home_v2_essentials_lines_modal_flow_1_step_2_detail_2",
                    "Effectuer des conversions"
                  ),
                  t(
                    "home_v2_essentials_lines_modal_flow_1_step_2_detail_3",
                    "Le solde s’affiche automatiquement selon le taux en vigueur"
                  ),
                ],
              },
              {
                title: t(
                  "home_v2_essentials_lines_modal_flow_1_step_3_title",
                  "Gérer ou fermer"
                ),
                desc: t(
                  "home_v2_essentials_lines_modal_flow_1_step_3_desc",
                  "Vous pouvez gérer votre ligne à tout moment. La désactivation est possible uniquement si le solde est à zéro."
                ),
                note: t(
                  "home_v2_essentials_lines_modal_flow_1_step_3_note_free_f5",
                  "La désactivation est également gratuite (hors frais réseau XRPL)."
                ),
              },
            ],
          },
          {
            key: "config",
            tabLabel: t("home_v2_essentials_6_title", "Paramètres"),
            title: t(
              "home_v2_essentials_6_modal_title",
              "Parcours · Configurer"
            ),
            intro: t(
              "home_v2_essentials_6_desc",
              "Mise en place simple, fonctionnement clair."
            ),
            steps: [
              {
                desc: t(
                  "home_v2_essentials_6_modal_point_1",
                  "Paramètres simples, guidés pas à pas."
                ),
              },
              {
                desc: t(
                  "home_v2_essentials_6_modal_point_2",
                  "Fonctionnement transparent, règles claires."
                ),
              },
              {
                desc: t(
                  "home_v2_essentials_6_modal_point_3",
                  "Notifications et sécurité configurables."
                ),
              },
            ],
          },
        ],
        note: "",
      },
      orderClassName: "order-5 lg:order-7",
      iconClassName:
        "text-[#F59E0B] bg-[rgba(245,158,11,0.08)] group-hover:bg-[rgba(245,158,11,0.14)]",
      borderHoverClassName: "group-hover:border-white/15",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
          <path
            d="M5 6h14M5 12h14M5 18h10"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
          />
          <circle
            cx="19"
            cy="18"
            r="2"
            stroke="currentColor"
            strokeWidth="1.25"
          />
        </svg>
      ),
    },
	    {
	      key: "demo_intro",
	      title: invitationTitle,
	      desc: invitationDescription,
	      orderClassName: "order-last lg:order-1 lg:-mb-2",
	      plainTitleClassName:
	        "text-white/90 font-montserrat font-semibold text-xl sm:text-base lg:text-base tracking-normal",
	      plainDescClassName: "text-white/60 text-lg sm:text-[15px] lg:text-sm",
      showArrow: true,
      isPlain: true,
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
          <circle
            cx="12"
            cy="12"
            r="9"
            stroke="currentColor"
            strokeWidth="1.25"
          />
          <path
            d="M10 8l6 4-6 4V8Z"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinejoin="round"
          />
        </svg>
      ),
    },
  ];

  const visibleActions = isCompact
    ? actions.filter((action) => !action.isPlain)
    : actions;

  const activeAction = actions.find(
    (action) => action.key === activeActionKey
  );
  // Intersection Observer pour l'animation au scroll des cartes (desktop uniquement)
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (isCompact) return; // Seulement pour variant="home"
    
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = entry.target.dataset.cardIndex;
            if (index !== undefined) {
              setVisibleCardIndices((prev) => {
                const newSet = new Set(prev);
                newSet.add(parseInt(index, 10));
                return newSet;
              });
            }
          }
        });
      },
      {
        threshold: 0.2,
        rootMargin: "0px 0px -100px 0px",
      }
    );

    cardRefsMap.current.forEach((ref) => {
      if (ref) observer.observe(ref);
    });

    return () => {
      observer.disconnect();
    };
  }, [isCompact]);

  const rootClassName = isCompact
    ? "h-full w-full flex flex-col min-h-0 gap-4"
    : "";
  const gridClassName = isCompact
    ? "grid grid-cols-1 grid-rows-7 gap-2 flex-1 min-h-0"
    : "grid sm:grid-cols-2 md:grid-cols-1 gap-2.5 md:gap-3";
  const cardPaddingClassName = isCompact ? "p-3" : "p-5";
  const baseLayoutClassName = isCompact
    ? "space-y-2"
    : "";
  const titleRowClassName = isCompact
    ? "flex items-center gap-2.5"
    : "flex items-center gap-2.5";
  const titleClassName = isCompact
    ? "text-white/80 font-montserrat font-semibold tracking-[0.18em] text-[10px] leading-snug"
    : "text-white/80 font-montserrat font-semibold tracking-widest text-[15px]";
  const descClassName = isCompact
    ? "text-[12px] text-white/65 leading-snug line-clamp-2"
    : "text-[14px] sm:text-[13px] text-white/55 leading-relaxed line-clamp-2";
  const ctaClassName = isCompact
    ? "flex items-center justify-end gap-1.5 text-[10px] text-white/45 transition-colors"
    : "flex items-center gap-2 text-xs text-white/45 transition-colors";

  const demoAction = actions.find((action) => action.key === "demo_intro");
  const listActions = isCompact
    ? visibleActions
    : visibleActions.filter((action) => action.key !== "demo_intro");
  const showInstitutionalNav = variant === "home" && !isCompact;
  const getActionsByKeys = (keys) => {
    const byKey = new Map(listActions.map((action) => [action.key, action]));
    return keys.map((key) => byKey.get(key)).filter(Boolean);
  };
  const operationActions = showInstitutionalNav
    ? getActionsByKeys(["pay", "receive_request", "convert", "buy"])
    : [];
  const configurationActions = showInstitutionalNav
    ? getActionsByKeys(["lines"])
    : [];

  const renderActionCard = (action, options = {}) => {
    const { wrapperClassNameOverride = "", keySuffix = "", cardIndex } = options;
    const cardLayoutClassName = baseLayoutClassName;
    const descLayoutClassName = "";
    const wrapperClassName =
      wrapperClassNameOverride || action.orderClassName || "";
    const isActive = activeActionKey === action.key;
    
    // Animation au scroll
    const isCardVisible = cardIndex === undefined || visibleCardIndices.has(cardIndex);
    const animationDelay = !isCompact && cardIndex !== undefined ? cardIndex * 100 : 0;
    
    // Mobile/Tablet : depuis la droite | Desktop : depuis la gauche
    const animationClass = !isCompact && cardIndex !== undefined
      ? `transition-all duration-700 ease-out ${
          isCardVisible 
            ? 'opacity-100 translate-x-0' 
            : 'opacity-0 translate-x-full lg:-translate-x-full'
        }`
      : '';
    
    const cardClasses = [
	      action.isPlain
	        ? "bg-transparent border-none shadow-none"
	        : [
	            "group/card relative w-full text-left cursor-pointer",
	            !showInstitutionalNav && "bg-transparent hover:bg-white/[0.03] focus-visible:bg-white/[0.03]",
	            "rounded-md",
	            "px-5 py-2.5 pl-6 md:py-3",
	            "h-[76px] md:h-[84px]",
	            "flex flex-col justify-center",
	            !showInstitutionalNav && "transition-[background-color] duration-200 ease-in-out",
	            !showInstitutionalNav && "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/15",
	            isActive
	              ? "bg-white/[0.05] before:content-[''] before:absolute before:left-0 before:top-2 before:bottom-2 md:before:top-2.5 md:before:bottom-2.5 before:w-[2px] before:rounded-full before:bg-white/20"
	              : "",
	          ]
            .filter(Boolean)
            .join(" "),
      action.isPlain ? cardPaddingClassName : "",
      action.isPlain ? "" : cardLayoutClassName,
      animationClass,
      showInstitutionalNav && styles.row,
      showInstitutionalNav && (action.isPlain ? styles.invitation : styles.operation),
    ]
      .filter(Boolean)
      .join(" ");
    const effectiveTitle = action.title;
    const effectiveDesc = action.desc;
    const cardContent = (
      <>
        <div
          className={
            action.isPlain ? "" : "flex items-center justify-between gap-3"
          }
        >
          <div className={titleRowClassName}>
            {!action.isPlain && (
              <span className={`inline-flex items-center shrink-0 leading-none ${showInstitutionalNav ? styles.icon : "text-white/60"}`}>
                {action.icon}
              </span>
            )}
            <div
              className={[
                action.isPlain
                  ? action.plainTitleClassName ||
                    "text-white/90 font-montserrat font-semibold text-sm sm:text-base tracking-normal"
                  : titleClassName,
                showInstitutionalNav && styles.label,
              ].filter(Boolean).join(" ")}
            >
              {effectiveTitle}
            </div>
          </div>
          {!action.isPlain && (
            <div className={ctaClassName}>
              <span className={`inline-flex items-center ${showInstitutionalNav ? styles.arrow : "text-white/35 group-hover/card:text-white/45 transition-colors"}`}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M9 6l6 6-6 6"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </div>
          )}
        </div>
        {action.showArrow ? (
          <>
            <div className="mt-2 lg:hidden">
              <p
                className={[
                  !showInstitutionalNav && "italic",
                  showInstitutionalNav && styles.description,
                  descLayoutClassName,
                  action.isPlain
                    ? action.plainDescClassName || "text-white/60 text-sm"
                    : descClassName,
                ].filter(Boolean).join(" ")}
              >
                {effectiveDesc}
              </p>
            </div>
            <div className="mt-2 hidden lg:flex items-start justify-between gap-3">
              <p
                className={[
                  !showInstitutionalNav && "italic",
                  showInstitutionalNav && styles.description,
                  descLayoutClassName,
                  action.isPlain
                    ? action.plainDescClassName || "text-white/60 text-sm"
                    : descClassName,
                ].filter(Boolean).join(" ")}
              >
                {effectiveDesc}
              </p>
              <span
                className={`inline-flex shrink-0 ${showInstitutionalNav ? styles.arrow : "text-white/35"}`}
                aria-hidden="true"
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M5 12h14"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M14 7l5 5-5 5"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </div>
          </>
        ) : (
          <p
            className={[
              "mt-1 italic",
              showInstitutionalNav && styles.description,
              descLayoutClassName,
              action.isPlain
                ? action.plainDescClassName || "text-white/60 text-sm"
                : descClassName,
            ].filter(Boolean).join(" ")}
          >
            {effectiveDesc}
          </p>
        )}
        {action.showArrow && (
          <div className="mt-3 flex justify-end lg:hidden">
            <span
              className="inline-flex text-white/35"
              aria-hidden="true"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 5v14"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <path
                  d="M7 14l5 5 5-5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </div>
        )}
      </>
    );

    if (action.isPlain) {
      return (
        <div
          key={`${action.key}${keySuffix ? `-${keySuffix}` : ""}`}
          className={wrapperClassName}
          ref={(el) => {
            if (cardIndex !== undefined && el) {
              cardRefsMap.current.set(cardIndex, el);
            }
          }}
          data-card-index={cardIndex}
          style={!isCompact && cardIndex !== undefined ? { transitionDelay: `${animationDelay}ms` } : {}}
        >
          {onDiscover && keySuffix === "desktop" ? (
            <button type="button" className={`block w-full text-left rtl:text-right ${cardClasses}`} onClick={onDiscover}>
              {cardContent}
            </button>
          ) : (
            <div className={cardClasses}>{cardContent}</div>
          )}
        </div>
      );
    }

    return (
      <div
        key={`${action.key}${keySuffix ? `-${keySuffix}` : ""}`}
        className={wrapperClassName}
        ref={(el) => {
          if (cardIndex !== undefined && el) {
            cardRefsMap.current.set(cardIndex, el);
          }
        }}
        data-card-index={cardIndex}
        style={!isCompact && cardIndex !== undefined ? { transitionDelay: `${animationDelay}ms` } : {}}
      >
        <button
          type="button"
          onClick={() => setActiveActionKey(action.key)}
          className={cardClasses}
          aria-haspopup="dialog"
          aria-expanded={activeActionKey === action.key}
        >
          {cardContent}
        </button>
      </div>
    );
  };

  return (
    <div className={`${rootClassName} ${className}`}>
      {isCompact && (
        <div className="px-0.5 text-center">
          <p className="text-[9px] uppercase tracking-[0.25em] text-white/50">
            {t("home_v2_demo_badge", "Démo du wallet (interface de compte)")}
          </p>
          <h3 className="mt-1 text-[28px] font-montserrat font-semibold text-white/90 leading-tight">
            {t("home_v2_demo_preview_title", "Démo interactive")}
          </h3>
	          <p className="mt-1 text-[11px] text-white/60 leading-snug line-clamp-2 italic">
	            {t(
	              "home_v2_demo_card_desc",
	              "Accès d’évaluation — aucune transaction réelle."
	            )}
	          </p>
	        </div>
	      )}

      <div className={gridClassName}>
        {!isCompact &&
          demoAction &&
          renderActionCard(demoAction, {
            wrapperClassNameOverride: "hidden lg:block lg:-mb-2",
            keySuffix: "desktop",
          })}
        {showInstitutionalNav ? (
          <>
            <p className="col-span-full px-5 pl-6 text-[13px] sm:text-[12px] font-semibold uppercase tracking-[0.22em] text-white/80">
              {t("home_v2_demo_nav_operations_label", "OPÉRATIONS")}
            </p>
            {operationActions.map((action, index) =>
              renderActionCard(action, { wrapperClassNameOverride: "order-none", cardIndex: index })
            )}
            <p className="col-span-full mt-2 px-5 pl-6 text-[13px] sm:text-[12px] font-semibold uppercase tracking-[0.22em] text-white/80">
              {t("home_v2_demo_nav_configuration_label", "CONFIGURATION")}
            </p>
            {configurationActions.map((action, index) =>
              renderActionCard(action, { wrapperClassNameOverride: "order-none", cardIndex: operationActions.length + index })
            )}
          </>
        ) : (
          listActions.map((action, index) => renderActionCard(action, { cardIndex: index }))
        )}
        {!isCompact &&
          demoAction &&
          renderActionCard(demoAction, {
            wrapperClassNameOverride: "hidden",
            keySuffix: "mobile",
          })}
      </div>

      {(activeAction?.modalLayout || activeAction?.modalPoints?.length || activeAction?.modalSections?.length) && (
        <WalletExplanationModal
          key={activeAction.key}
          action={activeAction}
          onClose={() => setActiveActionKey(null)}
          onOpenDemo={onOpenDemo}
        />
      )}
    </div>
  );
}
