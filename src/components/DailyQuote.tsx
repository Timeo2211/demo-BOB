import { useEffect, useMemo, useState } from 'react'
import { Sparkles, Timer, X } from 'lucide-react'

// ====== 200 citations motivantes ======
const QUOTES: { text: string; icon: string }[] = [
  { text: "La meilleure façon de prédire l'avenir, c'est de le créer.", icon: '🔮' },
  { text: "Le succès est la somme de petits efforts répétés.", icon: '🎯' },
  { text: "Tu es plus fort que tu ne le penses.", icon: '💪' },
  { text: "Chaque jour est une nouvelle chance.", icon: '🌅' },
  { text: "Un voyage de mille lieues commence par un seul pas.", icon: '👣' },
  { text: "Crois en toi, et tu seras déjà à mi-chemin.", icon: '✨' },
  { text: "L'échec n'est qu'une étape vers la réussite.", icon: '🪜' },
  { text: "Ton seul concurrent, c'est toi-même d'hier.", icon: '🪞' },
  { text: "Les petits pas conduisent aux grands voyages.", icon: '🧭' },
  { text: "Sois la lumière que tu veux voir dans le monde.", icon: '💡' },
  { text: "La gratitude transforme ce qu'on a en suffisance.", icon: '🙏' },
  { text: "Le bonheur n'est pas une destination, c'est un chemin.", icon: '🌈' },
  { text: "Fais aujourd'hui ce que d'autres ne veulent pas faire.", icon: '🔥' },
  { text: "Le temps qu'on apprécie n'est jamais du temps perdu.", icon: '⌛' },
  { text: "La discipline est le pont entre les rêves et la réalité.", icon: '🌉' },
  { text: "Sois patient avec toi-même.", icon: '🌱' },
  { text: "Ce qui ne te brise pas te rend plus fort.", icon: '🛡️' },
  { text: "Le courage, ce n'est pas l'absence de peur.", icon: '🦁' },
  { text: "L'optimisme est la foi qui mène à la réussite.", icon: '☀️' },
  { text: "Le seul vrai échec, c'est de ne pas essayer.", icon: '🚀' },
  { text: "Les rêves d'aujourd'hui sont les réalités de demain.", icon: '💭' },
  { text: "Respire. Tu vas y arriver.", icon: '🌬️' },
  { text: "Ne compare pas tes coulisses au film des autres.", icon: '🎬' },
  { text: "L'effort compte autant que le résultat.", icon: '⚖️' },
  { text: "Choisis le progrès, pas la perfection.", icon: '📈' },
  { text: "Sourire est gratuit. Et c'est contagieux.", icon: '😊' },
  { text: "Avance, même lentement, mais avance.", icon: '🐢' },
  { text: "L'aventure commence à la lisière de ta zone de confort.", icon: '🗺️' },
  { text: "Tu n'as pas besoin d'être parfait pour commencer.", icon: '🌟' },
  { text: "Aujourd'hui peut être ton meilleur jour si tu le décides.", icon: '🌞' },
  { text: "Tombe sept fois, lève-toi huit.", icon: '🥋' },
  { text: "L'action chasse la peur.", icon: '🏃' },
  { text: "Le mouvement est le remède au doute.", icon: '🌀' },
  { text: "Commence maintenant, perfectionne plus tard.", icon: '🛠️' },
  { text: "Bouge, même imparfaitement.", icon: '👟' },
  { text: "Lance-toi. Tu n'es jamais prêt à 100 %.", icon: '🪂' },
  { text: "Tu vaux plus que tu ne le crois.", icon: '💎' },
  { text: "Sois ton premier supporter.", icon: '📣' },
  { text: "Le diamant se forme sous la pression.", icon: '💍' },
  { text: "Garde la flamme allumée.", icon: '🕯️' },
  { text: "Recommence, plus sagement cette fois.", icon: '🔄' },
  { text: "Le vent ne dirige pas le navire, le capitaine si.", icon: '⛵' },
  { text: "Compte tes bénédictions, pas tes manques.", icon: '🙌' },
  { text: "Le bonheur est un choix quotidien.", icon: '😄' },
  { text: "Ris souvent, ris fort.", icon: '🤣' },
  { text: "Cherche la lumière, même dans l'ombre.", icon: '🔦' },
  { text: "Un pas par jour suffit.", icon: '🚶' },
  { text: "Améliore-toi de 1 % par jour.", icon: '📊' },
  { text: "Les habitudes façonnent ton destin.", icon: '🧱' },
  { text: "Tu deviens ce que tu fais chaque jour.", icon: '🔁' },
  { text: "La constance bat l'intensité.", icon: '🎼' },
  { text: "Vise la lune, tu atterriras dans les étoiles.", icon: '🌙' },
  { text: "Ne range pas tes rêves au placard.", icon: '🪄' },
  { text: "Rêve grand, agis petit, sois constant.", icon: '🌠' },
  { text: "Tes rêves méritent ton temps.", icon: '💫' },
  { text: "Aie peur et fais-le quand même.", icon: '🦋' },
  { text: "Le confort tue les rêves.", icon: '🛋️' },
  { text: "Sors de ta zone, ta vie commence là.", icon: '🚪' },
  { text: "Échoue vite, apprends vite.", icon: '🧪' },
  { text: "L'erreur est la maîtresse la plus honnête.", icon: '📚' },
  { text: "Tomber n'est pas un problème, rester au sol oui.", icon: '🏔️' },
  { text: "Rome ne s'est pas faite en un jour. Toi non plus.", icon: '🏛️' },
  { text: "Pense positif, deviens positif.", icon: '💚' },
  { text: "Ton esprit est ton terrain de jeu.", icon: '🧠' },
  { text: "Sois toi-même, les autres sont déjà pris.", icon: '🎭' },
  { text: "L'authenticité attire les bonnes personnes.", icon: '🧲' },
  { text: "Ne sois pas une copie. Sois l'original.", icon: '🖼️' },
  { text: "Reste dans ta voie.", icon: '🛤️' },
  { text: "Le talent fait gagner. Le travail rend champion.", icon: '🏆' },
  { text: "Ton effort silencieux est la vraie victoire.", icon: '🤫' },
  { text: "Apprécie l'instant, il ne reviendra plus.", icon: '🌸' },
  { text: "Le présent est le seul moment qui existe.", icon: '⏰' },
  { text: "Une journée de gratitude vaut mille jours de plainte.", icon: '🌻' },
  { text: "Donne sans attendre, reçois sans surprendre.", icon: '🎁' },
  { text: "La générosité revient toujours.", icon: '💝' },
  { text: "Aide quelqu'un aujourd'hui. Même petit, ça compte.", icon: '🤝' },
  { text: "L'écoute est le plus beau cadeau.", icon: '👂' },
  { text: "Parle moins, fais plus.", icon: '🤐' },
  { text: "Les actes valent mille mots.", icon: '🎯' },
  { text: "L'amour-propre est le fondement de tout.", icon: '❤️' },
  { text: "Prends soin de toi avant tout.", icon: '🛁' },
  { text: "Tu mérites le repos.", icon: '🛏️' },
  { text: "Le sommeil est un superpouvoir.", icon: '😴' },
  { text: "Bois de l'eau, respire, souris.", icon: '💧' },
  { text: "Marche, ton corps te remerciera.", icon: '🚶' },
  { text: "Le silence est parfois la meilleure réponse.", icon: '🔇' },
  { text: "Écoute ton intuition, elle sait.", icon: '🧙' },
  { text: "Suis ton cœur, ton cerveau suivra.", icon: '💗' },
  { text: "Reste curieux.", icon: '🔭' },
  { text: "Apprends quelque chose de nouveau chaque jour.", icon: '📚' },
  { text: "Lire, c'est voyager gratuitement.", icon: '📖' },
  { text: "Les bonnes questions valent mieux que les certitudes.", icon: '❓' },
  { text: "Sois éponge, puis filtre.", icon: '🧽' },
  { text: "Entoure-toi de gens qui te font grandir.", icon: '🌳' },
  { text: "Coupe les liens qui te tirent vers le bas.", icon: '✂️' },
  { text: "Tes amis sont le reflet de toi.", icon: '👥' },
  { text: "Quitte ce qui ne t'élève plus.", icon: '🛫' },
  { text: "Dis non sans culpabilité.", icon: '🚫' },
  { text: "Tes limites sont sacrées.", icon: '🛐' },
  { text: "Tu n'es responsable que de ce que tu fais.", icon: '🪪' },
  { text: "Sois fier de tes progrès, même minuscules.", icon: '🎉' },
  { text: "Célèbre chaque victoire.", icon: '🥂' },
  { text: "Tu as déjà fait beaucoup. Continue.", icon: '👏' },
  { text: "Regarde le chemin parcouru, pas seulement celui restant.", icon: '🌄' },
  { text: "Tes cicatrices sont des médailles.", icon: '🏅' },
  { text: "Chaque expérience t'a appris quelque chose.", icon: '🎓' },
  { text: "Pardonne-toi. C'est ainsi qu'on guérit.", icon: '🌷' },
  { text: "Le pardon te libère, pas l'autre.", icon: '🕊️' },
  { text: "Lâche prise, garde l'essentiel.", icon: '🪶' },
  { text: "Tout passe. Les nuages aussi.", icon: '☁️' },
  { text: "Tu as survécu à 100 % de tes pires jours.", icon: '💯' },
  { text: "Demain est une promesse, aujourd'hui une chance.", icon: '🌇' },
  { text: "Saute, le filet apparaîtra.", icon: '🎪' },
  { text: "Ferme les yeux. Imagine. Puis fais.", icon: '🧘' },
  { text: "Le mental est plus fort que la matière.", icon: '🧘‍♂️' },
  { text: "Mange ta peur au petit-déjeuner.", icon: '🍳' },
  { text: "Force le destin, il finira par céder.", icon: '⚔️' },
  { text: "Si ce n'est pas toi, alors qui ?", icon: '🤷' },
  { text: "Si ce n'est pas maintenant, alors quand ?", icon: '⏳' },
  { text: "Pose la question. Demande. Ose.", icon: '🙋' },
  { text: "Le pire qu'il puisse arriver, c'est qu'on te dise non.", icon: '😌' },
  { text: "Demande deux fois plus que ce que tu espères.", icon: '💼' },
  { text: "La négociation est un art, pas une bataille.", icon: '♟️' },
  { text: "Sois ferme avec les objectifs, doux avec les gens.", icon: '🌸' },
  { text: "L'humilité ouvre les portes que l'arrogance ferme.", icon: '🗝️' },
  { text: "Un grand homme reste petit.", icon: '🌱' },
  { text: "La force se voit dans la douceur.", icon: '🐅' },
  { text: "Aime sans condition, surtout toi-même.", icon: '💞' },
  { text: "Sois ta propre maison.", icon: '🏡' },
  { text: "Tu n'as personne à impressionner.", icon: '🪷' },
  { text: "Ton seul juge, c'est toi.", icon: '⚖️' },
  { text: "Les opinions des autres ne paient pas tes factures.", icon: '💰' },
  { text: "Concentre-toi sur ce que tu peux contrôler.", icon: '🎯' },
  { text: "Ce que les autres pensent, c'est leur problème.", icon: '🙃' },
  { text: "Trace ta route, peu importe le bruit.", icon: '🛣️' },
  { text: "Tu es le héros de ton histoire.", icon: '📖' },
  { text: "Écris ta légende, ne la lis pas.", icon: '✒️' },
  { text: "Aujourd'hui est une page blanche.", icon: '📄' },
  { text: "Tu es le créateur de tes journées.", icon: '🎨' },
  { text: "Crée plus que tu ne consommes.", icon: '🛠️' },
  { text: "Ton temps est ta plus grande monnaie.", icon: '⏱️' },
  { text: "Investis-toi avant d'investir ton argent.", icon: '🪙' },
  { text: "Apprends à dire merci.", icon: '🙏' },
  { text: "Apprends à dire pardon.", icon: '🤲' },
  { text: "Apprends à dire je t'aime.", icon: '💕' },
  { text: "Les mots ont le pouvoir de guérir ou de blesser.", icon: '💬' },
  { text: "Choisis tes mots, choisis ta vie.", icon: '📝' },
  { text: "Sois doux envers les autres. Tu ignores leur combat.", icon: '🌷' },
  { text: "Tu peux être la raison du sourire de quelqu'un.", icon: '🤗' },
  { text: "La gentillesse est un superpouvoir.", icon: '🦸' },
  { text: "Sois la personne dont tu aurais eu besoin enfant.", icon: '🧒' },
  { text: "Inspire avant d'expirer.", icon: '🌬️' },
  { text: "Inspire les autres par tes actes.", icon: '💫' },
  { text: "Sois un phare dans la tempête.", icon: '🏮' },
  { text: "Ton existence est un cadeau.", icon: '🎁' },
  { text: "Tu n'es pas obligé d'être productif tout le temps.", icon: '🛑' },
  { text: "Pause. Respire. Continue.", icon: '⏸️' },
  { text: "Ralentis pour aller plus loin.", icon: '🐌' },
  { text: "Le repos fait partie du travail.", icon: '💤' },
  { text: "Une bonne nuit change une vie.", icon: '🌜' },
  { text: "Le rire est la meilleure médecine.", icon: '😄' },
  { text: "Mange ce qui te nourrit, pas seulement ce qui te remplit.", icon: '🥗' },
  { text: "Le mouvement libère l'esprit.", icon: '🏃' },
  { text: "La nature guérit.", icon: '🌳' },
  { text: "Le ciel bleu existe au-dessus des nuages.", icon: '🌤️' },
  { text: "Cinq minutes au soleil valent une heure d'écran.", icon: '☀️' },
  { text: "Touche l'herbe.", icon: '🌿' },
  { text: "Écoute le silence.", icon: '🤫' },
  { text: "Respire profondément trois fois. C'est un cadeau.", icon: '🌬️' },
  { text: "L'amour est ce qu'on laisse derrière soi.", icon: '💗' },
  { text: "Ce que tu fais aux autres revient à toi.", icon: '↩️' },
  { text: "La bonté n'est jamais inutile.", icon: '🌷' },
  { text: "Souris à un inconnu. Ça peut changer sa journée.", icon: '👋' },
  { text: "Donne sans attendre de retour.", icon: '🎀' },
  { text: "La simplicité est la plus grande des sophistications.", icon: '🤍' },
  { text: "Moins, mais mieux.", icon: '✨' },
  { text: "Désencombre, mentalement aussi.", icon: '🧹' },
  { text: "Ce qui n'apporte pas de joie peut partir.", icon: '🗑️' },
  { text: "Garde ce qui compte. Laisse aller le reste.", icon: '🍃' },
  { text: "Tu n'as besoin de personne pour être complet.", icon: '🌕' },
  { text: "Tu es entier, là, maintenant.", icon: '🪨' },
  { text: "Le bonheur est ici, pas demain.", icon: '🌸' },
  { text: "La paix intérieure est ton vrai trésor.", icon: '🕯️' },
  { text: "Le moment parfait n'existe pas. Le moment présent oui.", icon: '⏳' },
  { text: "Aime ta vie avant qu'elle soit aimable.", icon: '🌹' },
  { text: "Le matin appartient à ceux qui se lèvent.", icon: '🌅' },
  { text: "Couche-toi tôt, ton futur toi te remerciera.", icon: '🌙' },
  { text: "La routine du matin façonne ta journée.", icon: '☕' },
  { text: "Bois un verre d'eau au réveil.", icon: '🥛' },
  { text: "Étire-toi. Bouge. Vis.", icon: '🤸' },
  { text: "Médite cinq minutes. Ton cerveau te dira merci.", icon: '🧘' },
  { text: "Écris trois choses pour lesquelles tu es reconnaissant.", icon: '📒' },
  { text: "Note tes idées, elles méritent de vivre.", icon: '📝' },
  { text: "Ton carnet est ton meilleur ami.", icon: '📓' },
  { text: "Pose ton téléphone. Regarde le ciel.", icon: '📵' },
  { text: "Déconnecte pour te reconnecter.", icon: '🔌' },
  { text: "Sois présent. C'est rare et précieux.", icon: '🎁' },
  { text: "La vie passe. Ne la regarde pas que sur ton écran.", icon: '📱' },
  { text: "Aujourd'hui, choisis-toi.", icon: '💖' },
  { text: "Tu es exactement où tu dois être.", icon: '📍' },
]

function getQuoteForDate(date: Date) {
  const start = new Date(date.getFullYear(), 0, 0)
  const dayOfYear = Math.floor((date.getTime() - start.getTime()) / 86_400_000)
  return QUOTES[dayOfYear % QUOTES.length]
}

const STORAGE_KEY = 'daily-quote-opened-date'

type Phase = 'closed' | 'playing' | 'revealed'

// ====== 12 mini-jeux cognitifs (adultes 25-55 ans) ======
type GameKey =
  | 'math' | 'stroop' | 'capital' | 'synonym'
  | 'sequence' | 'flag' | 'memory' | 'category'
  | 'antonym' | 'count' | 'reaction' | 'anagram'

const GAMES: { key: GameKey; label: string }[] = [
  { key: 'math', label: 'Calcul mental ➕' },
  { key: 'stroop', label: 'Stroop — couleur du mot 🎨' },
  { key: 'capital', label: 'Capitale du pays 🗺️' },
  { key: 'synonym', label: 'Trouve le synonyme 📚' },
  { key: 'sequence', label: 'Suite logique 🔢' },
  { key: 'flag', label: 'Reconnais le drapeau 🚩' },
  { key: 'memory', label: 'Mémorise le code 🧠' },
  { key: 'category', label: 'Trouve l\'intrus 🔍' },
  { key: 'antonym', label: 'Trouve l\'antonyme ↔️' },
  { key: 'count', label: 'Compte les ⭐ 👁️' },
  { key: 'reaction', label: 'Réflexe au feu vert 🚦' },
  { key: 'anagram', label: 'Anagramme — mot mêlé 🔤' },
]

// ====== Composant principal ======
export default function DailyQuote() {
  const todayKey = useMemo(() => {
    const d = new Date()
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  }, [])
  const quote = useMemo(() => getQuoteForDate(new Date()), [])

  const [phase, setPhase] = useState<Phase>('closed')
  const [game, setGame] = useState<GameKey>('math')
  const [duration, setDuration] = useState<number | null>(null)
  const [gameKeyVersion, setGameKeyVersion] = useState(0)
  // Citation actuellement affichée (par défaut celle du jour, peut être remplacée par une bonus)
  const [shownQuote, setShownQuote] = useState(quote)
  const [bonusCount, setBonusCount] = useState(0)

  useEffect(() => {
    const last = localStorage.getItem(STORAGE_KEY)
    if (last === todayKey) setPhase('revealed')
  }, [todayKey])

  const start = () => {
    const pick = GAMES[Math.floor(Math.random() * GAMES.length)]
    setGame(pick.key)
    setGameKeyVersion((v) => v + 1)
    setDuration(null)
    setPhase('playing')
  }

  const handleWin = (durationMs: number) => {
    setDuration(durationMs / 1000)
    setShownQuote(quote)
    setBonusCount(0)
    setPhase('revealed')
    localStorage.setItem(STORAGE_KEY, todayKey)
  }

  const reset = () => {
    localStorage.removeItem(STORAGE_KEY)
    setPhase('closed')
    setDuration(null)
    setShownQuote(quote)
    setBonusCount(0)
  }

  const drawAnotherQuote = () => {
    let candidate = QUOTES[Math.floor(Math.random() * QUOTES.length)]
    // Évite la citation actuellement affichée
    let safety = 0
    while (candidate.text === shownQuote.text && safety < 20) {
      candidate = QUOTES[Math.floor(Math.random() * QUOTES.length)]
      safety++
    }
    setShownQuote(candidate)
    setBonusCount((c) => c + 1)
  }

  const giveUp = () => {
    setPhase('closed')
  }

  // Fermeture du modal sur Esc
  useEffect(() => {
    if (phase !== 'playing') return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') giveUp()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [phase])

  const gameLabel = GAMES.find((g) => g.key === game)?.label ?? ''

  return (
    <>
      {/* Carte inline : invitation (closed) ou citation révélée */}
      <div className="relative mb-4 overflow-hidden rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-900/5">
        {(phase === 'closed' || phase === 'playing') && (
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="animate-wiggle text-4xl">🎪</span>
              <div>
                <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-amber-700">
                  <Sparkles className="h-3 w-3" /> Citation du jour
                </p>
                <p className="mt-0.5 text-sm font-semibold text-slate-700">
                  Bienvenue à la kermesse Bob ! Tire un mini-jeu au hasard.
                </p>
                <p className="mt-0.5 text-[10px] text-slate-400">
                  {GAMES.length} jeux possibles
                </p>
              </div>
            </div>
            <button
              onClick={start}
              className="shrink-0 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-extrabold uppercase tracking-wider text-white shadow-md transition hover:scale-105 hover:bg-amber-600 active:scale-95"
            >
              ▶ Jouer
            </button>
          </div>
        )}

        {phase === 'revealed' && (
          <div
            key={shownQuote.text}
            className="animate-pop flex items-center gap-3"
          >
            <span className="text-4xl">{shownQuote.icon}</span>
            <div className="flex-1">
              <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-amber-700">
                <Sparkles className="h-3 w-3" />
                {bonusCount === 0 ? 'Citation du jour' : `Citation bonus #${bonusCount}`}
                {duration !== null && bonusCount === 0 && (
                  <span className="flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-amber-800">
                    <Timer className="h-2.5 w-2.5" />
                    {duration.toFixed(2)}s
                  </span>
                )}
              </p>
              <p className="mt-0.5 text-base font-bold italic text-slate-800">
                « {shownQuote.text} »
              </p>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1">
              <button
                onClick={drawAnotherQuote}
                className="rounded-full bg-amber-500 px-2.5 py-1 text-[9px] font-bold uppercase tracking-widest text-white shadow-sm transition hover:bg-amber-600"
                title="Tirer une autre citation"
              >
                🎲 Une autre
              </button>
              <button
                onClick={reset}
                className="rounded-full bg-slate-100 px-2.5 py-1 text-[9px] font-bold uppercase tracking-widest text-slate-500 transition hover:bg-slate-200"
              >
                Rejouer
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Pop-up modal pour le jeu */}
      {phase === 'playing' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
          onClick={giveUp}
        >
          <div
            className="animate-pop relative w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Bouton fermeture */}
            <button
              onClick={giveUp}
              className="absolute right-3 top-3 rounded-full p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              title="Fermer (Esc)"
            >
              <X className="h-5 w-5" />
            </button>

            {/* En-tête */}
            <div className="mb-3">
              <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-amber-700">
                <Sparkles className="h-3 w-3 animate-pulse" /> Kermesse Bob
              </p>
              <h2 className="mt-0.5 text-lg font-extrabold text-slate-900">
                {gameLabel}
              </h2>
            </div>

            {/* Zone de jeu */}
            <GameRouter
              key={`${game}-${gameKeyVersion}`}
              game={game}
              onWin={handleWin}
            />

            {/* Actions */}
            <div className="mt-3 flex items-center justify-between">
              <button
                onClick={start}
                className="rounded-full bg-slate-100 px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-600 transition hover:bg-slate-200"
                title="Tirer un autre jeu"
              >
                🎲 Autre jeu
              </button>
              <p className="text-[10px] text-slate-400">
                Échap pour abandonner
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

// ====== Router de jeu ======
function GameRouter({
  game,
  onWin,
}: {
  game: GameKey
  onWin: (ms: number) => void
}) {
  switch (game) {
    case 'math': return <MathGame onWin={onWin} />
    case 'stroop': return <StroopGame onWin={onWin} />
    case 'capital': return <CapitalGame onWin={onWin} />
    case 'synonym': return <SynonymGame onWin={onWin} />
    case 'sequence': return <SequenceGame onWin={onWin} />
    case 'flag': return <FlagGame onWin={onWin} />
    case 'memory': return <MemoryGame onWin={onWin} />
    case 'category': return <CategoryGame onWin={onWin} />
    case 'antonym': return <AntonymGame onWin={onWin} />
    case 'count': return <CountGame onWin={onWin} />
    case 'reaction': return <ReactionGame onWin={onWin} />
    case 'anagram': return <AnagramGame onWin={onWin} />
  }
}

// ================================
// ======== LES MINI-JEUX =========
// ================================

type WinProps = { onWin: (ms: number) => void }

const Area: React.FC<{ children: React.ReactNode; bg?: string; ring?: string }> = ({
  children,
  bg = 'bg-amber-50',
  ring = 'ring-amber-200',
}) => (
  <div className={`relative h-24 select-none overflow-hidden rounded-xl ${bg} ring-2 ${ring}`}>
    {children}
  </div>
)

// ================================
// ======= JEUX COGNITIFS =========
// ================================

// ----- 1. Calcul mental -----
const MATH_PROBLEMS: { q: string; r: number }[] = [
  { q: '12 + 27', r: 39 }, { q: '45 - 18', r: 27 }, { q: '8 × 7', r: 56 },
  { q: '9 × 6', r: 54 }, { q: '125 - 47', r: 78 }, { q: '13 × 4', r: 52 },
  { q: '14 + 28', r: 42 }, { q: '7 × 9', r: 63 }, { q: '85 - 39', r: 46 },
  { q: '15 × 4', r: 60 }, { q: '64 + 17', r: 81 }, { q: '11 × 8', r: 88 },
  { q: '23 + 49', r: 72 }, { q: '6 × 12', r: 72 }, { q: '17 × 3', r: 51 },
]
function MathGame({ onWin }: WinProps) {
  const [startedAt] = useState(() => Date.now())
  const [p] = useState(() => MATH_PROBLEMS[Math.floor(Math.random() * MATH_PROBLEMS.length)])
  const [opts] = useState(() => {
    const fakes = new Set<number>()
    while (fakes.size < 3) {
      const d = Math.floor(Math.random() * 13) - 6 || 1
      const x = p.r + d
      if (x !== p.r && x > 0) fakes.add(x)
    }
    return [p.r, ...Array.from(fakes)].sort(() => Math.random() - 0.5)
  })
  const [wrong, setWrong] = useState(false)
  const click = (n: number) => {
    if (n === p.r) onWin(Date.now() - startedAt)
    else { setWrong(true); setTimeout(() => setWrong(false), 400) }
  }
  return (
    <Area bg="bg-indigo-50" ring="ring-indigo-300">
      <p className={`absolute left-0 right-0 top-2 text-center text-xl font-extrabold text-indigo-900 ${wrong ? 'animate-shake' : ''}`}>{p.q} = ?</p>
      <div className="flex h-full items-end justify-center gap-2 pb-2">
        {opts.map((o, i) => (
          <button key={i} onClick={() => click(o)} className="rounded bg-indigo-500 px-3 py-1.5 text-sm font-bold text-white hover:bg-indigo-600 active:scale-95">{o}</button>
        ))}
      </div>
    </Area>
  )
}

// ----- 2. Stroop -----
function StroopGame({ onWin }: WinProps) {
  const COLORS = ['#ef4444', '#22c55e', '#3b82f6', '#f59e0b', '#a855f7']
  const NAMES = ['ROUGE', 'VERT', 'BLEU', 'JAUNE', 'VIOLET']
  const [startedAt] = useState(() => Date.now())
  const [wordIdx] = useState(() => Math.floor(Math.random() * COLORS.length))
  const [colorIdx] = useState(() => {
    let c = Math.floor(Math.random() * COLORS.length)
    while (c === wordIdx) c = Math.floor(Math.random() * COLORS.length)
    return c
  })
  const [palette] = useState(() => COLORS.map((c, i) => ({ c, i })).sort(() => Math.random() - 0.5))
  const [wrong, setWrong] = useState(false)
  const click = (i: number) => {
    if (i === colorIdx) onWin(Date.now() - startedAt)
    else { setWrong(true); setTimeout(() => setWrong(false), 400) }
  }
  return (
    <Area bg="bg-slate-50" ring="ring-slate-300">
      <p className="absolute left-0 right-0 top-1 text-center text-[10px] text-slate-600">Clique la <em>couleur</em> du mot (pas le mot lu !)</p>
      <p className="absolute left-0 right-0 top-7 text-center text-2xl font-extrabold" style={{ color: COLORS[colorIdx] }}>{NAMES[wordIdx]}</p>
      <div className={`flex h-full items-end justify-center gap-2 pb-2 ${wrong ? 'animate-shake' : ''}`}>
        {palette.map((p) => (
          <button key={p.i} onClick={() => click(p.i)} className="h-8 w-8 rounded-full shadow transition hover:scale-110" style={{ backgroundColor: p.c }} />
        ))}
      </div>
    </Area>
  )
}

// ----- 3. Capitale -----
const CAPITALS = [
  { country: 'France', capital: 'Paris', others: ['Lyon', 'Marseille', 'Bordeaux'] },
  { country: 'Espagne', capital: 'Madrid', others: ['Barcelone', 'Séville', 'Valence'] },
  { country: 'Italie', capital: 'Rome', others: ['Milan', 'Naples', 'Venise'] },
  { country: 'Allemagne', capital: 'Berlin', others: ['Munich', 'Hambourg', 'Cologne'] },
  { country: 'Royaume-Uni', capital: 'Londres', others: ['Manchester', 'Liverpool', 'Édimbourg'] },
  { country: 'Portugal', capital: 'Lisbonne', others: ['Porto', 'Faro', 'Braga'] },
  { country: 'Belgique', capital: 'Bruxelles', others: ['Anvers', 'Liège', 'Bruges'] },
  { country: 'Pays-Bas', capital: 'Amsterdam', others: ['Rotterdam', 'La Haye', 'Utrecht'] },
  { country: 'Pologne', capital: 'Varsovie', others: ['Cracovie', 'Gdańsk', 'Łódź'] },
  { country: 'Grèce', capital: 'Athènes', others: ['Thessalonique', 'Patras', 'Héraklion'] },
  { country: 'Canada', capital: 'Ottawa', others: ['Toronto', 'Montréal', 'Vancouver'] },
  { country: 'Australie', capital: 'Canberra', others: ['Sydney', 'Melbourne', 'Brisbane'] },
  { country: 'Suède', capital: 'Stockholm', others: ['Göteborg', 'Malmö', 'Uppsala'] },
  { country: 'Maroc', capital: 'Rabat', others: ['Casablanca', 'Marrakech', 'Fès'] },
]
function CapitalGame({ onWin }: WinProps) {
  const [startedAt] = useState(() => Date.now())
  const [item] = useState(() => CAPITALS[Math.floor(Math.random() * CAPITALS.length)])
  const [opts] = useState(() => [item.capital, ...item.others].sort(() => Math.random() - 0.5))
  const [wrong, setWrong] = useState(false)
  const click = (o: string) => {
    if (o === item.capital) onWin(Date.now() - startedAt)
    else { setWrong(true); setTimeout(() => setWrong(false), 400) }
  }
  return (
    <Area bg="bg-sky-50" ring="ring-sky-300">
      <p className="absolute left-0 right-0 top-2 text-center text-sm font-semibold text-sky-900">Capitale de <span className="font-extrabold">{item.country}</span> ?</p>
      <div className={`flex h-full items-end justify-center gap-2 pb-2 ${wrong ? 'animate-shake' : ''}`}>
        {opts.map((o, i) => (
          <button key={i} onClick={() => click(o)} className="rounded bg-sky-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-sky-600 active:scale-95">{o}</button>
        ))}
      </div>
    </Area>
  )
}

// ----- 4. Synonyme -----
const SYNONYMS = [
  { word: 'joyeux', s: 'heureux', d: ['triste', 'fâché', 'calme'] },
  { word: 'rapide', s: 'vif', d: ['lent', 'fort', 'petit'] },
  { word: 'courageux', s: 'brave', d: ['peureux', 'timide', 'gentil'] },
  { word: 'intelligent', s: 'malin', d: ['bête', 'lent', 'fatigué'] },
  { word: 'magnifique', s: 'splendide', d: ['laid', 'moyen', 'simple'] },
  { word: 'énorme', s: 'gigantesque', d: ['minuscule', 'moyen', 'mince'] },
  { word: 'amical', s: 'sociable', d: ['hostile', 'muet', 'froid'] },
  { word: 'calme', s: 'serein', d: ['agité', 'stressé', 'bruyant'] },
  { word: 'beau', s: 'élégant', d: ['affreux', 'banal', 'usé'] },
  { word: 'triste', s: 'mélancolique', d: ['joyeux', 'pressé', 'rapide'] },
  { word: 'commencer', s: 'débuter', d: ['finir', 'arrêter', 'rester'] },
  { word: 'difficile', s: 'ardu', d: ['simple', 'aisé', 'rapide'] },
]
function SynonymGame({ onWin }: WinProps) {
  const [startedAt] = useState(() => Date.now())
  const [item] = useState(() => SYNONYMS[Math.floor(Math.random() * SYNONYMS.length)])
  const [opts] = useState(() => [item.s, ...item.d].sort(() => Math.random() - 0.5))
  const [wrong, setWrong] = useState(false)
  const click = (o: string) => {
    if (o === item.s) onWin(Date.now() - startedAt)
    else { setWrong(true); setTimeout(() => setWrong(false), 400) }
  }
  return (
    <Area bg="bg-violet-50" ring="ring-violet-300">
      <p className="absolute left-0 right-0 top-2 text-center text-sm font-semibold text-violet-900">Synonyme de <span className="font-extrabold italic">{item.word}</span></p>
      <div className={`flex h-full items-end justify-center gap-2 pb-2 ${wrong ? 'animate-shake' : ''}`}>
        {opts.map((o, i) => (
          <button key={i} onClick={() => click(o)} className="rounded bg-violet-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-violet-600 active:scale-95">{o}</button>
        ))}
      </div>
    </Area>
  )
}

// ----- 5. Suite logique -----
const SEQUENCES = [
  { seq: [2, 4, 8, 16], r: 32, d: [24, 30, 64] },
  { seq: [1, 4, 9, 16], r: 25, d: [20, 24, 32] },
  { seq: [3, 6, 12, 24], r: 48, d: [36, 40, 50] },
  { seq: [1, 1, 2, 3, 5], r: 8, d: [6, 7, 10] },
  { seq: [10, 20, 40, 80], r: 160, d: [100, 120, 140] },
  { seq: [1, 3, 6, 10], r: 15, d: [12, 13, 18] },
  { seq: [5, 10, 20, 40], r: 80, d: [60, 70, 100] },
  { seq: [2, 5, 10, 17], r: 26, d: [20, 24, 30] },
  { seq: [3, 9, 27, 81], r: 243, d: [162, 200, 300] },
  { seq: [7, 14, 28, 56], r: 112, d: [84, 90, 100] },
]
function SequenceGame({ onWin }: WinProps) {
  const [startedAt] = useState(() => Date.now())
  const [item] = useState(() => SEQUENCES[Math.floor(Math.random() * SEQUENCES.length)])
  const [opts] = useState(() => [item.r, ...item.d].sort(() => Math.random() - 0.5))
  const [wrong, setWrong] = useState(false)
  const click = (n: number) => {
    if (n === item.r) onWin(Date.now() - startedAt)
    else { setWrong(true); setTimeout(() => setWrong(false), 400) }
  }
  return (
    <Area bg="bg-teal-50" ring="ring-teal-300">
      <p className="absolute left-0 right-0 top-2 text-center text-sm font-semibold text-teal-900">{item.seq.join(' · ')} · <span className="text-2xl font-extrabold text-teal-700">?</span></p>
      <div className={`flex h-full items-end justify-center gap-2 pb-2 ${wrong ? 'animate-shake' : ''}`}>
        {opts.map((o, i) => (
          <button key={i} onClick={() => click(o)} className="rounded bg-teal-500 px-3 py-1.5 text-sm font-bold text-white hover:bg-teal-600 active:scale-95">{o}</button>
        ))}
      </div>
    </Area>
  )
}

// ----- 6. Drapeau -----
const FLAGS = [
  { flag: '🇫🇷', c: 'France', d: ['Italie', 'Belgique', 'Allemagne'] },
  { flag: '🇪🇸', c: 'Espagne', d: ['Portugal', 'France', 'Italie'] },
  { flag: '🇩🇪', c: 'Allemagne', d: ['Autriche', 'Belgique', 'Pays-Bas'] },
  { flag: '🇮🇹', c: 'Italie', d: ['France', 'Espagne', 'Portugal'] },
  { flag: '🇵🇹', c: 'Portugal', d: ['Espagne', 'Brésil', 'Italie'] },
  { flag: '🇬🇧', c: 'Royaume-Uni', d: ['USA', 'Australie', 'France'] },
  { flag: '🇺🇸', c: 'États-Unis', d: ['Royaume-Uni', 'Canada', 'Australie'] },
  { flag: '🇯🇵', c: 'Japon', d: ['Chine', 'Corée', 'Vietnam'] },
  { flag: '🇨🇦', c: 'Canada', d: ['USA', 'Australie', 'Norvège'] },
  { flag: '🇧🇷', c: 'Brésil', d: ['Argentine', 'Portugal', 'Mexique'] },
  { flag: '🇨🇭', c: 'Suisse', d: ['Belgique', 'Autriche', 'Pologne'] },
  { flag: '🇳🇱', c: 'Pays-Bas', d: ['Belgique', 'Allemagne', 'Luxembourg'] },
  { flag: '🇸🇪', c: 'Suède', d: ['Norvège', 'Finlande', 'Danemark'] },
  { flag: '🇲🇽', c: 'Mexique', d: ['Argentine', 'Brésil', 'Pérou'] },
]
function FlagGame({ onWin }: WinProps) {
  const [startedAt] = useState(() => Date.now())
  const [item] = useState(() => FLAGS[Math.floor(Math.random() * FLAGS.length)])
  const [opts] = useState(() => [item.c, ...item.d].sort(() => Math.random() - 0.5))
  const [wrong, setWrong] = useState(false)
  const click = (o: string) => {
    if (o === item.c) onWin(Date.now() - startedAt)
    else { setWrong(true); setTimeout(() => setWrong(false), 400) }
  }
  return (
    <Area bg="bg-rose-50" ring="ring-rose-300">
      <span className="absolute left-1/2 top-1 -translate-x-1/2 text-4xl">{item.flag}</span>
      <div className={`flex h-full items-end justify-center gap-2 pb-2 ${wrong ? 'animate-shake' : ''}`}>
        {opts.map((o, i) => (
          <button key={i} onClick={() => click(o)} className="rounded bg-rose-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-600 active:scale-95">{o}</button>
        ))}
      </div>
    </Area>
  )
}

// ----- 7. Mémorise le code -----
function MemoryGame({ onWin }: WinProps) {
  const [startedAt] = useState(() => Date.now())
  const [code] = useState(() => Math.floor(10000 + Math.random() * 89999).toString())
  const [showing, setShowing] = useState(true)
  const [opts] = useState(() => {
    const fakes = new Set<string>([code])
    while (fakes.size < 4) {
      const arr = code.split('')
      const i = Math.floor(Math.random() * arr.length)
      arr[i] = String(Math.floor(Math.random() * 10))
      fakes.add(arr.join(''))
    }
    return Array.from(fakes).sort(() => Math.random() - 0.5)
  })
  const [wrong, setWrong] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setShowing(false), 2000)
    return () => clearTimeout(t)
  }, [])
  const click = (o: string) => {
    if (o === code) onWin(Date.now() - startedAt)
    else { setWrong(true); setTimeout(() => setWrong(false), 400) }
  }
  return (
    <Area bg="bg-amber-50" ring="ring-amber-300">
      {showing ? (
        <div className="flex h-full items-center justify-center">
          <span className="text-4xl font-extrabold tabular-nums tracking-widest text-amber-900">{code}</span>
        </div>
      ) : (
        <>
          <p className="absolute left-0 right-0 top-1 text-center text-[10px] text-amber-800">Quel était le code ?</p>
          <div className={`flex h-full items-end justify-center gap-2 pb-2 ${wrong ? 'animate-shake' : ''}`}>
            {opts.map((o, i) => (
              <button key={i} onClick={() => click(o)} className="rounded bg-amber-500 px-3 py-1.5 text-sm font-bold tabular-nums text-white hover:bg-amber-600 active:scale-95">{o}</button>
            ))}
          </div>
        </>
      )}
    </Area>
  )
}

// ----- 8. Trouve l'intrus (catégorie) -----
const CATEGORIES = [
  { items: ['Pomme', 'Poire', 'Cerise', 'Tomate'], odd: 'Tomate' },
  { items: ['Lion', 'Tigre', 'Aigle', 'Léopard'], odd: 'Aigle' },
  { items: ['Piano', 'Violon', 'Guitare', 'Vélo'], odd: 'Vélo' },
  { items: ['Rouge', 'Bleu', 'Vert', 'Cercle'], odd: 'Cercle' },
  { items: ['Mars', 'Vénus', 'Lune', 'Jupiter'], odd: 'Lune' },
  { items: ['Paris', 'Madrid', 'Lyon', 'Rome'], odd: 'Lyon' },
  { items: ['Football', 'Tennis', 'Basket', 'Échecs'], odd: 'Échecs' },
  { items: ['Espagnol', 'Italien', 'Russe', 'Brésilien'], odd: 'Brésilien' },
  { items: ['Lundi', 'Mars', 'Juin', 'Septembre'], odd: 'Lundi' },
  { items: ['Carotte', 'Salade', 'Banane', 'Tomate'], odd: 'Banane' },
]
function CategoryGame({ onWin }: WinProps) {
  const [startedAt] = useState(() => Date.now())
  const [item] = useState(() => CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)])
  const [opts] = useState(() => [...item.items].sort(() => Math.random() - 0.5))
  const [wrong, setWrong] = useState(false)
  const click = (o: string) => {
    if (o === item.odd) onWin(Date.now() - startedAt)
    else { setWrong(true); setTimeout(() => setWrong(false), 400) }
  }
  return (
    <Area bg="bg-emerald-50" ring="ring-emerald-300">
      <p className="absolute left-0 right-0 top-2 text-center text-sm font-semibold text-emerald-900">Quel est l'intrus ?</p>
      <div className={`flex h-full items-end justify-center gap-2 pb-2 ${wrong ? 'animate-shake' : ''}`}>
        {opts.map((o, i) => (
          <button key={i} onClick={() => click(o)} className="rounded bg-emerald-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-600 active:scale-95">{o}</button>
        ))}
      </div>
    </Area>
  )
}

// ----- 9. Antonyme -----
const ANTONYMS = [
  { word: 'rapide', a: 'lent', d: ['vif', 'fort', 'pressé'] },
  { word: 'grand', a: 'petit', d: ['large', 'haut', 'épais'] },
  { word: 'chaud', a: 'froid', d: ['tiède', 'doux', 'humide'] },
  { word: 'jour', a: 'nuit', d: ['matin', 'soir', 'soleil'] },
  { word: 'heureux', a: 'triste', d: ['calme', 'fatigué', 'pressé'] },
  { word: 'lourd', a: 'léger', d: ['dense', 'gros', 'épais'] },
  { word: 'vieux', a: 'jeune', d: ['neuf', 'récent', 'moderne'] },
  { word: 'ouvert', a: 'fermé', d: ['caché', 'secret', 'bloqué'] },
  { word: 'monter', a: 'descendre', d: ['voler', 'courir', 'rester'] },
  { word: 'aimer', a: 'détester', d: ['ignorer', 'apprécier', 'oublier'] },
  { word: 'riche', a: 'pauvre', d: ['économe', 'avare', 'modeste'] },
  { word: 'plein', a: 'vide', d: ['rempli', 'lourd', 'dense'] },
]
function AntonymGame({ onWin }: WinProps) {
  const [startedAt] = useState(() => Date.now())
  const [item] = useState(() => ANTONYMS[Math.floor(Math.random() * ANTONYMS.length)])
  const [opts] = useState(() => [item.a, ...item.d].sort(() => Math.random() - 0.5))
  const [wrong, setWrong] = useState(false)
  const click = (o: string) => {
    if (o === item.a) onWin(Date.now() - startedAt)
    else { setWrong(true); setTimeout(() => setWrong(false), 400) }
  }
  return (
    <Area bg="bg-fuchsia-50" ring="ring-fuchsia-300">
      <p className="absolute left-0 right-0 top-2 text-center text-sm font-semibold text-fuchsia-900">Contraire de <span className="font-extrabold italic">{item.word}</span></p>
      <div className={`flex h-full items-end justify-center gap-2 pb-2 ${wrong ? 'animate-shake' : ''}`}>
        {opts.map((o, i) => (
          <button key={i} onClick={() => click(o)} className="rounded bg-fuchsia-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-fuchsia-600 active:scale-95">{o}</button>
        ))}
      </div>
    </Area>
  )
}

// ----- 10. Compte les ⭐ -----
function CountGame({ onWin }: WinProps) {
  const [startedAt] = useState(() => Date.now())
  const [targetCount] = useState(() => 3 + Math.floor(Math.random() * 6)) // 3-8 stars
  const TOTAL = 16
  const [items] = useState(() => {
    const arr: string[] = []
    const idxs = new Set<number>()
    while (idxs.size < targetCount) idxs.add(Math.floor(Math.random() * TOTAL))
    for (let i = 0; i < TOTAL; i++) arr.push(idxs.has(i) ? '⭐' : '🌙')
    return arr
  })
  const [opts] = useState(() => {
    const fakes = new Set<number>([targetCount])
    while (fakes.size < 4) {
      const d = Math.floor(Math.random() * 5) - 2 || 1
      const x = targetCount + d
      if (x !== targetCount && x > 0 && x <= TOTAL) fakes.add(x)
    }
    return Array.from(fakes).sort((a, b) => a - b)
  })
  const [wrong, setWrong] = useState(false)
  const click = (n: number) => {
    if (n === targetCount) onWin(Date.now() - startedAt)
    else { setWrong(true); setTimeout(() => setWrong(false), 400) }
  }
  return (
    <Area bg="bg-indigo-950" ring="ring-amber-400">
      <div className="grid h-full grid-cols-8 items-center gap-0.5 p-2 pt-7">
        {items.map((it, i) => (
          <span key={i} className="text-center text-base">{it}</span>
        ))}
      </div>
      <p className="absolute left-0 right-0 top-1 text-center text-[10px] font-bold text-amber-200">Combien d'⭐ ?</p>
      <div className={`absolute bottom-1 left-0 right-0 flex justify-center gap-1 ${wrong ? 'animate-shake' : ''}`}>
        {opts.map((o) => (
          <button key={o} onClick={() => click(o)} className="rounded bg-amber-500 px-2 py-0.5 text-xs font-bold text-white hover:bg-amber-600">{o}</button>
        ))}
      </div>
    </Area>
  )
}

// ----- 11. Réflexe au feu vert -----
function ReactionGame({ onWin }: WinProps) {
  const [ready, setReady] = useState(false)
  const [tooEarly, setTooEarly] = useState(false)
  const [greenAt, setGreenAt] = useState(0)
  useEffect(() => {
    const t = setTimeout(() => { setReady(true); setGreenAt(Date.now()) }, 800 + Math.random() * 1800)
    return () => clearTimeout(t)
  }, [])
  const click = () => {
    if (!ready) { setTooEarly(true); setTimeout(() => setTooEarly(false), 400); return }
    onWin(Date.now() - greenAt)
  }
  return (
    <button onClick={click} className={`flex h-24 w-full items-center justify-center rounded-xl text-lg font-extrabold uppercase tracking-wider text-white shadow-md transition active:scale-95 ${tooEarly ? 'animate-shake bg-rose-500' : ready ? 'bg-emerald-500' : 'bg-amber-500'}`}>
      {tooEarly ? '⚠️ Trop tôt !' : ready ? '🟢 TAP MAINTENANT !' : '⏳ Attends le vert…'}
    </button>
  )
}

// ----- 12. Anagramme -----
const ANAGRAMS = [
  { real: 'CHIEN', fakes: ['CHEIN', 'NICHE', 'NICEH'] },
  { real: 'AMOUR', fakes: ['MROUA', 'OUMRA', 'RUMOA'] },
  { real: 'ARBRE', fakes: ['BRREA', 'RBREA', 'ABRRE'] },
  { real: 'ROUGE', fakes: ['GOREU', 'RUGEO', 'ORGUE'] },
  { real: 'TABLE', fakes: ['BLATE', 'TALEB', 'ETBLA'] },
  { real: 'LIVRE', fakes: ['VLREI', 'RIVEL', 'IRVLE'] },
  { real: 'MAISON', fakes: ['MIOSAN', 'AMSNOI', 'NOSIAM'] },
  { real: 'SOLEIL', fakes: ['LISOLE', 'EILOSL', 'LOSEIL'] },
  { real: 'CHEVAL', fakes: ['VALECH', 'EVCHAL', 'CHELAV'] },
  { real: 'MUSIQUE', fakes: ['QUEMSIU', 'UMSIQEU', 'IUSEQUM'] },
]
function scramble(s: string): string {
  const arr = s.split('')
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]]
  }
  const out = arr.join('')
  return out === s ? scramble(s) : out
}
function AnagramGame({ onWin }: WinProps) {
  const [startedAt] = useState(() => Date.now())
  const [item] = useState(() => ANAGRAMS[Math.floor(Math.random() * ANAGRAMS.length)])
  const [scrambled] = useState(() => scramble(item.real))
  const [opts] = useState(() => [item.real, ...item.fakes].sort(() => Math.random() - 0.5))
  const [wrong, setWrong] = useState(false)
  const click = (o: string) => {
    if (o === item.real) onWin(Date.now() - startedAt)
    else { setWrong(true); setTimeout(() => setWrong(false), 400) }
  }
  return (
    <Area bg="bg-yellow-50" ring="ring-yellow-400">
      <p className="absolute left-0 right-0 top-1 text-center text-[10px] text-amber-800">Quel mot peut-on former avec ces lettres ?</p>
      <p className="absolute left-0 right-0 top-5 text-center text-2xl font-extrabold tracking-widest text-amber-900">{scrambled}</p>
      <div className={`flex h-full items-end justify-center gap-2 pb-2 ${wrong ? 'animate-shake' : ''}`}>
        {opts.map((o, i) => (
          <button key={i} onClick={() => click(o)} className="rounded bg-amber-500 px-2.5 py-1.5 text-xs font-bold tabular-nums text-white hover:bg-amber-600 active:scale-95">{o}</button>
        ))}
      </div>
    </Area>
  )
}
