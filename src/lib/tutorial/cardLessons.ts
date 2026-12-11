import type { Lesson } from './lessons';

// The card game track of the "How to play" tutorial: the basics of a two-player game of the
// Pokémon Trading Card Game. Written in our own words and checked against the official
// Pokémon Trading Card Game Rules booklet (Scarlet & Violet era).
export const CARD_LESSONS: Lesson[] = [
  {
    id: 'tcg-setup',
    track: 'cards',
    title: 'Goal and setup',
    icon: '🃏',
    summary: 'Your deck, your hand, your Prize cards, and how you win.',
    steps: [
      {
        title: 'Two players, two decks',
        blocks: [
          {
            kind: 'text',
            text: 'In the Pokémon Trading Card Game, two players each bring their own deck. A deck has exactly 60 cards, and you may include no more than four copies of any one card, apart from basic Energy.',
          },
          {
            kind: 'text',
            text: 'Your Pokémon battle your opponent’s Pokémon, one Active Pokémon on each side at a time, with more waiting on the Bench.',
          },
          {
            kind: 'tip',
            text: 'New to the game? A ready-made 60-card deck, such as an ex Battle Deck, is the easiest way to start.',
          },
        ],
      },
      {
        title: 'Setting up the table',
        blocks: [
          {
            kind: 'bullets',
            items: [
              { label: 'Flip a coin', text: 'The winner of the flip decides which player goes first.' },
              { label: 'Shuffle and draw', text: 'Each player shuffles and draws 7 cards.' },
              { label: 'Pick an Active', text: 'Put one Basic Pokémon face down as your Active Pokémon.' },
              { label: 'Fill the Bench', text: 'You may put up to 5 more Basic Pokémon face down on your Bench.' },
              { label: 'Set out Prizes', text: 'Put the top 6 cards of your deck aside face down. These are your Prize cards.' },
              { label: 'Start', text: 'Both players flip their Pokémon face up, and the game begins.' },
            ],
          },
          {
            kind: 'tip',
            text: 'No Basic Pokémon in your opening hand? Show it to your opponent, shuffle it back and draw 7 again. This is called a mulligan, and your opponent may draw one extra card for each one.',
          },
        ],
      },
      {
        title: 'Three ways to win',
        blocks: [
          {
            kind: 'bullets',
            items: [
              { label: 'Prizes', text: 'Take all 6 of your Prize cards.' },
              { label: 'No Pokémon left', text: 'Knock Out your opponent’s last Pokémon in play.' },
              { label: 'Empty deck', text: 'Your opponent has no card to draw at the start of their turn.' },
            ],
          },
        ],
      },
      {
        title: 'Quick check',
        quiz: {
          question: 'How many cards does each player draw to start the game?',
          choices: ['5', '6', '7', '10'],
          answer: 2,
          explanation:
            'You start with a hand of 7. Separately, you set aside 6 cards from the top of your deck as Prize cards.',
        },
      },
    ],
  },
  {
    id: 'tcg-cards',
    track: 'cards',
    title: 'Kinds of cards',
    icon: '📇',
    summary: 'Pokémon, Energy and Trainer cards, and what each one does.',
    steps: [
      {
        title: 'Pokémon cards',
        blocks: [
          {
            kind: 'text',
            text: 'Pokémon cards are your fighters. Each shows its HP (how much damage it can take), its type, its attacks, and its Weakness, Resistance and Retreat Cost.',
          },
          {
            kind: 'bullets',
            items: [
              { label: 'Basic', text: 'Can be played straight from your hand onto the Bench.' },
              { label: 'Stage 1', text: 'Evolves from a Basic Pokémon by being placed on top of it.' },
              { label: 'Stage 2', text: 'Evolves from a Stage 1 Pokémon.' },
            ],
          },
          { kind: 'pokemon', id: 4, name: 'charmander', caption: 'Basic: Charmander' },
          { kind: 'pokemon', id: 5, name: 'charmeleon', caption: 'Stage 1: Charmeleon, evolves from Charmander' },
          { kind: 'pokemon', id: 6, name: 'charizard', caption: 'Stage 2: Charizard, evolves from Charmeleon' },
        ],
      },
      {
        title: 'Energy cards',
        blocks: [
          {
            kind: 'text',
            text: 'Attacks need Energy. You attach Energy cards to your Pokémon, and each attack lists the Energy it needs. The game has 11 types, including Grass, Fire, Water, Lightning, Psychic, Fighting, Darkness and Metal.',
          },
          {
            kind: 'tip',
            text: 'A Colorless symbol in an attack’s cost can be paid with Energy of any type.',
          },
        ],
      },
      {
        title: 'Trainer cards',
        blocks: [
          {
            kind: 'text',
            text: 'Trainer cards help you out: they draw cards, search your deck, heal or switch Pokémon. There are a few kinds, and each has its own limit.',
          },
          {
            kind: 'bullets',
            items: [
              { label: 'Item', text: 'Play as many as you like in a turn.' },
              { label: 'Supporter', text: 'Strong effects, but only one per turn.' },
              { label: 'Stadium', text: 'Stays in play and affects both players, until another Stadium replaces it.' },
              { label: 'Pokémon Tool', text: 'Attaches to one of your Pokémon, one Tool per Pokémon.' },
            ],
          },
        ],
      },
      {
        title: 'Quick check',
        quiz: {
          question: 'How many Supporter cards can you play in one turn?',
          choices: ['None', 'One', 'Two', 'As many as you like'],
          answer: 1,
          explanation: 'Only one Supporter per turn. Item cards have no such limit.',
        },
      },
    ],
  },
  {
    id: 'tcg-turn',
    track: 'cards',
    title: 'Your turn',
    icon: '🔄',
    summary: 'Draw, play your cards, then attack.',
    steps: [
      {
        title: 'Start by drawing',
        blocks: [
          {
            kind: 'text',
            text: 'Every turn begins with drawing one card from your deck. Then you can do any of the actions on the next screen, in any order, before you attack.',
          },
        ],
      },
      {
        title: 'What you can do',
        blocks: [
          {
            kind: 'bullets',
            items: [
              { label: 'Bench Basics', text: 'Put Basic Pokémon onto your Bench, up to 5 there.' },
              { label: 'Attach Energy', text: 'Attach one Energy card from your hand to one of your Pokémon. Only once per turn.' },
              { label: 'Evolve', text: 'Place an evolution card on the Pokémon it evolves from.' },
              { label: 'Play Trainers', text: 'Play Items, one Supporter and one Stadium.' },
              { label: 'Retreat', text: 'Once per turn, swap your Active Pokémon with a Benched one by discarding Energy equal to its Retreat Cost.' },
              { label: 'Use Abilities', text: 'Some Pokémon have Abilities you can use as the card describes.' },
            ],
          },
        ],
      },
      {
        title: 'Evolving has limits',
        blocks: [
          {
            kind: 'text',
            text: 'Neither player can evolve on their very first turn, and a Pokémon can’t evolve on the same turn it was put into play. It can evolve once per turn after that.',
          },
          {
            kind: 'tip',
            text: 'Evolving keeps the damage and Energy already on the Pokémon, but clears any Special Conditions.',
          },
        ],
      },
      {
        title: 'Attack last',
        blocks: [
          {
            kind: 'text',
            text: 'Attacking is the last thing you do. Once your Active Pokémon attacks, your turn ends.',
          },
          {
            kind: 'tip',
            text: 'The player who goes first can’t attack on their first turn, and can’t play a Supporter card then either.',
          },
        ],
      },
      {
        title: 'Quick check',
        quiz: {
          question: 'You have three Energy cards in hand. How many can you attach this turn?',
          choices: ['One', 'Two', 'All three', 'None until you attack'],
          answer: 0,
          explanation:
            'You may attach one Energy card per turn, so plan ahead which Pokémon needs it most. Some Trainer cards and Abilities let you attach more.',
        },
      },
    ],
  },
  {
    id: 'tcg-attacking',
    track: 'cards',
    title: 'Attacking and damage',
    icon: '⚡',
    summary: 'Paying for attacks, damage counters, Weakness and Resistance.',
    steps: [
      {
        title: 'Paying for an attack',
        blocks: [
          {
            kind: 'text',
            text: 'To use an attack, your Active Pokémon must have at least the Energy shown next to it. The Energy stays attached after you attack, so you can attack again next turn.',
          },
        ],
      },
      {
        title: 'Damage counters',
        blocks: [
          {
            kind: 'text',
            text: 'The number beside an attack is its damage. Each damage counter stands for 10 damage, so a 60-damage attack puts 6 counters on the Defending Pokémon.',
          },
          {
            kind: 'text',
            text: 'Damage stays on a Pokémon from turn to turn. When the total reaches its HP, it is Knocked Out.',
          },
        ],
      },
      {
        title: 'Weakness and Resistance',
        blocks: [
          {
            kind: 'text',
            text: 'Types matter here too, but the card itself tells you. Look at the bottom of the Defending Pokémon.',
          },
          {
            kind: 'bullets',
            items: [
              { label: 'Weakness ×2', text: 'If the attacker’s type matches the Weakness, the damage is doubled.' },
              { label: 'Resistance −30', text: 'If it matches the Resistance, take 30 off the damage.' },
            ],
          },
          {
            kind: 'tip',
            text: 'Apply Weakness first, then Resistance, and only to the Active Pokémon, never to Benched ones. These are the usual numbers, so always go by the card.',
          },
          { kind: 'pokemon', id: 909, name: 'fuecoco', caption: 'A Fire attacker, like Fuecoco,' },
          { kind: 'pokemon', id: 906, name: 'sprigatito', caption: 'does double damage to Sprigatito, which is weak to Fire' },
        ],
      },
      {
        title: 'Quick check',
        quiz: {
          question: 'Your attack does 50 damage. The Defending Pokémon is weak to your type (×2). How much damage does it take?',
          choices: ['50', '70', '100', '150'],
          answer: 2,
          explanation: 'Weakness doubles the damage: 50 × 2 = 100, which is 10 damage counters.',
        },
      },
    ],
  },
  {
    id: 'tcg-knockouts',
    track: 'cards',
    title: 'Knock Outs and Prizes',
    icon: '🏅',
    summary: 'What happens when a Pokémon is Knocked Out.',
    steps: [
      {
        title: 'Knocked Out',
        blocks: [
          {
            kind: 'text',
            text: 'When a Pokémon has damage equal to or more than its HP, it is Knocked Out. Its owner puts it, and every card attached to it, into the discard pile.',
          },
        ],
      },
      {
        title: 'Taking a Prize',
        blocks: [
          {
            kind: 'text',
            text: 'Each time you Knock Out one of your opponent’s Pokémon, you take one of your Prize cards into your hand. Some powerful Pokémon, such as Pokémon ex, give up two Prize cards when Knocked Out.',
          },
          {
            kind: 'text',
            text: 'The player whose Active Pokémon was Knocked Out must then move a Benched Pokémon up to be the new Active Pokémon.',
          },
        ],
      },
      {
        title: 'Running out of Pokémon',
        blocks: [
          {
            kind: 'text',
            text: 'If their Active Pokémon is Knocked Out and they have nothing on the Bench to replace it, they lose. That is why it pays to keep a few Pokémon on your Bench.',
          },
        ],
      },
      {
        title: 'Quick check',
        quiz: {
          question: 'You have taken 5 Prize cards. What happens when you take your last one?',
          choices: ['Your opponent draws a card', 'You win the game', 'You shuffle your Prizes back', 'Nothing special'],
          answer: 1,
          explanation: 'Taking your sixth and last Prize card wins the game straight away.',
        },
      },
    ],
  },
  {
    id: 'tcg-conditions',
    track: 'cards',
    title: 'Special Conditions',
    icon: '💤',
    summary: 'Asleep, Burned, Confused, Paralyzed and Poisoned.',
    steps: [
      {
        title: 'Five conditions',
        blocks: [
          {
            kind: 'text',
            text: 'Some attacks leave the Defending Pokémon with a Special Condition. Only the Active Pokémon can have one, so moving it to the Bench clears them all.',
          },
          {
            kind: 'bullets',
            items: [
              { label: 'Asleep', text: 'Can’t attack or retreat. Between turns, flip a coin: heads, it wakes up.' },
              { label: 'Burned', text: 'Between turns, it takes 2 damage counters, then flip a coin: heads, it recovers.' },
              { label: 'Confused', text: 'When it attacks, flip a coin: tails, the attack fails and it takes 3 damage counters itself.' },
              { label: 'Paralyzed', text: 'Can’t attack or retreat. It recovers at the end of its owner’s next turn.' },
              { label: 'Poisoned', text: 'Between turns, it takes 1 damage counter.' },
            ],
          },
        ],
      },
      {
        title: 'Turning the card',
        blocks: [
          {
            kind: 'text',
            text: 'Asleep, Confused and Paralyzed are shown by turning the card, so a Pokémon can only have one of those three at a time; a new one replaces the old. Burned and Poisoned use markers instead, so they can be combined with the others, though never two of the same marker.',
          },
          {
            kind: 'text',
            text: 'Conditions take effect in Pokémon Checkup, a step between turns, in this order: Poisoned, Burned, Asleep, Paralyzed.',
          },
          {
            kind: 'tip',
            text: 'Evolving the Pokémon or moving it to the Bench clears every Special Condition on it.',
          },
        ],
      },
      {
        title: 'Final quiz',
        quiz: {
          question: 'Your Active Pokémon is Paralyzed. What can you do this turn to keep playing?',
          choices: [
            'Attack as normal',
            'Retreat it to the Bench',
            'Evolve it, if you have its evolution card',
            'Nothing until it wakes up',
          ],
          answer: 2,
          explanation:
            'A Paralyzed Pokémon can’t attack or retreat, but evolving it removes the condition. Some Trainer cards can also switch it out.',
        },
      },
      {
        title: 'You’re ready',
        blocks: [
          {
            kind: 'text',
            text: 'That covers a full game. Grab a deck, find a friend, and use this Pokédex to look up any Pokémon you draw.',
          },
          { kind: 'tip', text: 'You can come back to any lesson from the How to play screen.' },
        ],
      },
    ],
  },
];
