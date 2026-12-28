/**
 * DiscipleSHIFT: the church's discipleship pathway, as the Pathway homepage design
 * presents it.
 *
 * Source: the DiscipleSHIFT website designer kit (December 2026) and the DiscipleSHIFT
 * 2027 executive outline. The four stages are stable year-round; the quarterly campaign
 * (`currentCampaign`) is the only part meant to change, once a quarter.
 *
 * The kit asks for its marks and illustrations to be used as supplied, never redrawn,
 * so every image here is the kit's own file under /images/discipleshift.
 */

const ART = '/images/discipleshift'

export interface PathwayStage {
  /** The public word for the stage. */
  stage: 'Encounter' | 'Belong' | 'Abide' | 'Multiply'
  /** The DiscipleSHIFT name of the same stage. */
  shift: string
  /** The approved R, F, D or L mark. */
  mark: string
  /** The illustrated pathway icon. */
  art: string
  artAlt: string
  focus: string
  invitation: string
  action: { label: string; href: string }
}

export const pathwayStages: readonly PathwayStage[] = [
  {
    stage: 'Encounter',
    shift: 'RelationSHIFT',
    mark: `${ART}/mark-relationshift.svg`,
    art: `${ART}/pathway-encounter.svg`,
    artAlt: 'A person walking toward an open door, where Jesus stands with His hand held out.',
    focus: 'My relationship with God',
    invitation:
      'Come as you are. Worship with us on Sabbath, ask what we believe, or study the Bible with someone.',
    action: { label: 'Explore faith', href: '/about/beliefs' },
  },
  {
    stage: 'Belong',
    shift: 'FellowSHIFT',
    mark: `${ART}/mark-fellowshift.svg`,
    art: `${ART}/pathway-belong.svg`,
    artAlt: 'A person walking up to a table where three others are already sitting together.',
    focus: 'My relationship with others',
    invitation:
      'Faith grows with other people around it. Our Care Groups meet on Fridays, and there is a place for you in one.',
    action: { label: 'Find a Care Group', href: '/ministries/care-group' },
  },
  {
    stage: 'Abide',
    shift: 'DiscipleSHIFT',
    mark: `${ART}/mark-discipleshift.svg`,
    art: `${ART}/pathway-abide.svg`,
    artAlt: 'A person walking hand in hand with Jesus, a small plant growing at their feet.',
    focus: 'My growth in Christ',
    invitation:
      'Stay close to Jesus from one week to the next, through prayer, Scripture and a simple practice we share.',
    action: { label: 'Grow in Christ', href: '/prayer' },
  },
  {
    stage: 'Multiply',
    shift: 'LeaderSHIFT',
    mark: `${ART}/mark-leadershift.svg`,
    art: `${ART}/pathway-multiply.svg`,
    artAlt: 'Three people climbing a hill, each reaching back to help the one behind.',
    focus: 'My responsibility to disciple others',
    invitation:
      'Pass on what you have been given. Serve where you are needed, mentor someone younger, and help another person take a step.',
    action: { label: 'Serve and mentor', href: '/ministries' },
  },
]

export const pathwayValues = [
  {
    name: 'Biblical Truth',
    line: "We are shaped by and committed to God's Word.",
    detail: 'Scripture guides our teaching, preaching, decisions, discipleship, and daily lives.',
    art: `${ART}/value-biblical-truth.svg`,
    artAlt: 'Jesus reaching out to a child who stands on an open Bible.',
    photo: {
      src: '/images/life/open-bible.webp',
      alt: 'A study Bible open to Romans, held in the pew during worship.',
      position: '50% 50%',
    },
  },
  {
    name: 'Authentic Community',
    line: 'We intentionally build meaningful, Christ-centered relationships.',
    detail:
      'Relationships where people are known, supported, encouraged, and given a place to belong.',
    art: `${ART}/value-authentic-community.svg`,
    artAlt: 'A circle of people whose arms meet in the shape of a heart.',
    photo: {
      src: '/images/life/fellowship-kitchen.webp',
      alt: 'Clairemont members gathered around the fellowship kitchen island after the service.',
      position: '50% 45%',
    },
  },
  {
    name: 'Generational Discipleship',
    line: 'We intentionally develop disciples across every generation.',
    detail:
      'Children, youth, young adults, adults, families, and new believers, equipped to follow Jesus and disciple others.',
    art: `${ART}/value-generational-discipleship.svg`,
    artAlt: 'An older man, a woman and a child walking together on one path.',
    photo: {
      src: '/images/pastor-website-assets/pastor-team.webp',
      alt: 'Pastor Robert Berry and Pastor London L. Lee standing together in the Clairemont sanctuary.',
      position: '50% 22%',
    },
  },
] as const

/** The Tuesday practice from the 2027 outline, in its own words. */
export const weeklyPractice = [
  {
    word: 'See',
    model: 'Vision',
    art: `${ART}/formation-see.svg`,
    line: "Read the week's passage and write down what Jesus wants.",
  },
  {
    word: 'Love',
    model: 'Desire',
    art: `${ART}/formation-love.svg`,
    line: 'Pray for that desire, and for one person by name.',
  },
  {
    word: 'Live',
    model: 'Whole Person',
    art: `${ART}/formation-live.svg`,
    line: 'Do one thing that day to obey it and reach that person.',
  },
] as const

export interface CampaignWeek {
  /** The Sabbath, as `YYYY-MM-DD`. */
  date: string
  passage: string
  focus: string
  /** Where the passage happens, as the dial names it. */
  place: string
}

/**
 * The quarter now running. Replace this object each quarter; the pathway above it
 * does not change. Dates and passages are the established 13-week Acts plan.
 */
export const currentCampaign = {
  shift: 'RelationSHIFT',
  stage: 'Encounter',
  mark: `${ART}/mark-relationshift.svg`,
  title: 'A Life of Victory',
  season: 'January to March 2027',
  summary:
    'Thirteen Sabbaths in the Book of Acts, from the road to Emmaus to Paul in Rome: the risen Christ still at work through a church filled with His Spirit.',
  action: { label: 'Explore the series', href: '/watch' },
  weeks: [
    {
      date: '2027-01-02',
      passage: 'Luke 24:13–35, 44–49',
      focus: 'The risen Christ redirects life',
      place: 'The road to Emmaus',
    },
    {
      date: '2027-01-09',
      passage: 'Acts 1:1–14',
      focus: 'Kingdom expectations and prayer',
      place: 'The Mount of Olives',
    },
    {
      date: '2027-01-16',
      passage: 'Acts 2:22–47',
      focus: 'Conviction and common life',
      place: 'Jerusalem, at Pentecost',
    },
    {
      date: '2027-01-23',
      passage: 'Acts 3:1–26; 4:1–22',
      focus: 'Compassion and bold witness',
      place: 'The temple in Jerusalem',
    },
    {
      date: '2027-01-30',
      passage: 'Acts 5:1–42; 6:1–7; 8:1–4',
      focus: 'Integrity, service and witness',
      place: 'Judea and Samaria',
    },
    {
      date: '2027-02-06',
      passage: 'Acts 9:1–31',
      focus: 'Conversion and new purpose',
      place: 'The road to Damascus',
    },
    {
      date: '2027-02-13',
      passage: 'Acts 10:1–48; 11:1–18',
      focus: 'Inclusion and transformed attitudes',
      place: 'Joppa and Caesarea',
    },
    {
      date: '2027-02-20',
      passage: 'Acts 12:1–25; 13:1–52; 14:1–28',
      focus: 'Trust and mission',
      place: 'Antioch, Cyprus and Galatia',
    },
    {
      date: '2027-02-27',
      passage: 'Acts 15:1–35; 16:1–40',
      focus: 'Grace, unity and obedience',
      place: 'Jerusalem to Philippi',
    },
    {
      date: '2027-03-06',
      passage: 'Acts 17:1–34; 18:1–22',
      focus: 'Scripture and discernment',
      place: 'Thessalonica, Athens and Corinth',
    },
    {
      date: '2027-03-13',
      passage: 'Acts 19:1–41; 20:1–38',
      focus: 'Renouncing rival allegiances',
      place: 'Ephesus',
    },
    {
      date: '2027-03-20',
      passage: 'Acts 21:17–40; 22–26',
      focus: 'Faithful witness',
      place: 'Jerusalem and Caesarea',
    },
    {
      date: '2027-03-27',
      passage: 'Acts 27:1–44; 28:1–31',
      focus: 'Victory, and Communion',
      place: 'By sea to Rome',
    },
  ] satisfies CampaignWeek[],
} as const
