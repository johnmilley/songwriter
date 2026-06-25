/* examples.js — starter songs tuned to the user's taste.
 *
 * IMPORTANT: all lyrics here are ORIGINAL writing meant to *evoke* each
 * artist's style and typical chord vocabulary. They are not transcriptions
 * of copyrighted songs — they're seeds to write over, demonstrating capos,
 * fingerpicking tabs, dynamics and progressions characteristic of each act.
 */
window.EXAMPLE_SONGS = [
  {
    id: "ex-lenker",
    title: "Paper Birch",
    artist: "in the style of Adrianne Lenker",
    body: `{title: Paper Birch}
{artist: in the style of Adrianne Lenker}
{key: C}
{capo: 3}
{tempo: 72}

{comment: Fingerpicked intro (Travis picking, capo 3 shapes)}
{sot}
e|-----0-------0-------0-------0-----|
B|-------1-------1-------3-------1---|
G|-----0---0-------0---------0-------|  C        Am
D|---2-----------2-----0-----2------|
A|-3-------0-----------------0-------|
E|--------------3-------------------|
{eot}

{comment: Verse 1}
[C]Morning on the [Am]floorboards, cold as [F]river stone
[C]You left a [Am]sweater and the [G]radio [F]on
[C]I keep your [Am]handwriting folded [F]in a book
[Am]Every line a [F]doorway I'm too [G]scared to look

{comment: Chorus}
[F]Paper birch, [C]paper birch
[Am]Peeling back the [G]years
[F]I was younger [C]than the snow
[Am]Older than my [G]fears`
  },
  {
    id: "ex-waxahatchee",
    title: "Saint Cloud Morning",
    artist: "in the style of Waxahatchee",
    body: `{title: Saint Cloud Morning}
{artist: in the style of Waxahatchee}
{key: G}
{capo: 2}
{tempo: 96}

{comment: Verse 1}
[G]I drove the long way [D]into town
[Em]Windows down, the [C]heat coming up off the ground
[G]Pulled a thread of [D]something true
[Em]Out of all the [C]careless things we do

{comment: Chorus}
[C]And I am not [G]running anymore
[D]I'm just walking [Em]slow
[C]Toward the version [G]of myself
[D]I keep learning how to [Em]know

{comment: Verse 2}
[G]Coffee gone cold [D]on the dash
[Em]Old receipts and a [C]twenty in the trash
[G]I forgave you [D]in my sleep
[Em]Now it's mine to [C]carry, mine to keep`
  },
  {
    id: "ex-dylan",
    title: "Talkin' County Line",
    artist: "in the style of Bob Dylan",
    body: `{title: Talkin' County Line}
{artist: in the style of Bob Dylan}
{key: G}
{capo: 0}
{tempo: 112}

{comment: Verse 1 (strum, G-C-D, harmonica in G)}
[G]Well I came down the highway with a [C]hole in my [G]shoe
[G]Carrying a suitcase and a [D]headful of news
[G]The sheriff said son you [C]can't sleep [G]here
[G]I said mister I been [D]nowhere for a [G]year

{comment: Chorus}
[C]And the wind don't ask your [G]name
[C]The rain don't take the [G]blame
[G]Everybody's got a [C]reason and a [G]road
[G]And a [D]heavy thing they [G]never told

{comment: Verse 2}
[G]I met a gambler and a [C]preacher on a [G]train
[G]One sold mercy, one sold [D]the very same
[G]They both got off at the [C]edge of the [G]plain
[G]And I never could [D]tell the two [G]again`
  },
  {
    id: "ex-crj",
    title: "Call It Love",
    artist: "in the style of Carly Rae Jepsen",
    body: `{title: Call It Love}
{artist: in the style of Carly Rae Jepsen}
{key: C}
{capo: 0}
{tempo: 120}

{comment: Verse (bright, palm-muted eighths)}
[C]Two in the morning and the [G]city's still awake
[Am]Texting you a feeling that I [F]can't quite shake
[C]Every traffic light is [G]turning into gold
[Am]Tell me that you want it 'cause I [F]want it more

{comment: Pre-Chorus}
[Am]Don't, [F]don't overthink it now
[C]Put your hands up, [G]turn the volume loud

{comment: Chorus}
[C]So call it love, [G]call it whatever you want
[Am]I'll be the one [F]dancing in the front
[C]Call it love, [G]call it a little too much
[Am]I don't need a reason, [F]I just need your touch`
  },
  {
    id: "ex-olivia",
    title: "Spite",
    artist: "in the style of Olivia Rodrigo",
    body: `{title: Spite}
{artist: in the style of Olivia Rodrigo}
{key: Am}
{capo: 0}
{tempo: 88}

{comment: Verse (soft, clean — let it breathe)}
[Am]You said I'd never [F]make it on my own
[C]Bet you're really [G]proud now, all alone
[Am]I kept every [F]careless thing you said
[C]Filed it all away [G]inside my head

{comment: Pre-Chorus (build)}
[F]And I'm not over it, I [C]lied
[G]I rehearse it every [Am]night

{comment: Chorus (loud — full distortion, slam the down-strums)}
[F]So here's to spite, [C]here's to proving you [G]wrong
[Am]I wrote a stupid, [F]perfect, vicious [C]song
[F]Here's to the girl [C]you said would never [G]grow
[Am]Look at me [F]now, the one thing you [C]don't know`
  },
  {
    id: "ex-robyn",
    title: "Dancing On My Own Two Feet",
    artist: "in the style of Robyn",
    body: `{title: Dancing On My Own Two Feet}
{artist: in the style of Robyn}
{key: Am}
{capo: 0}
{tempo: 116}

{comment: Verse (steady, four-on-the-floor feel even unplugged)}
[Am]I see you in the corner with somebody [F]new
[C]Pretend I didn't notice, that's the [G]thing I do
[Am]The bass is in my chest like a [F]second heart
[C]I came here to lose you, now I'm [G]coming apart

{comment: Chorus (euphoric and sad at once)}
[F]But I'll keep dancing on my [C]own two feet
[G]Crying to the [Am]beat
[F]Every broken thing in [C]me is bright
[G]Under the [Am]light`
  },
  {
    id: "ex-travis",
    title: "Slow Rain",
    artist: "in the style of Travis",
    body: `{title: Slow Rain}
{artist: in the style of Travis}
{key: G}
{capo: 0}
{tempo: 80}

{comment: Verse (gentle britpop strum)}
[Em]Why does it always [C]start to rain
[G]The minute that I [D]learn your name
[Em]Why does the morning [C]feel so far
[G]When you're not [D]where you are

{comment: Chorus}
[C]And I would walk it [G]all the way
[D]Just to hear you [Em]say
[C]That the grey is [G]only grey
[D]Until it [Em]breaks`
  },
  {
    id: "ex-wilco",
    title: "Radio Static Heart",
    artist: "in the style of Wilco",
    body: `{title: Radio Static Heart}
{artist: in the style of Wilco}
{key: A}
{capo: 0}
{tempo: 92}

{comment: Verse (loose alt-country, let the A ring)}
[A]I was tuning in a [D]station that was [A]mostly snow
[A]A voice between the [E]numbers said it's [D]time to [A]go
[A]I taped it to a [D]reel I'll never [A]play again
[A]Some songs are only [E]honest in the [D]static and the [A]rain

{comment: Chorus}
[D]So turn it up, the [A]signal's almost [E]gone
[D]Every word a [A]little wrong
[D]My radio [A]static heart
[E]Falling apart in [D]perfect [A]time`
  }
];
