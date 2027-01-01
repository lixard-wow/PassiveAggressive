const AWARDS = [
  { id: "reply-all", title: "Outstanding Achievement in Replying All", reason: "For keeping 214 people informed about lunch." },
  { id: "participated", title: "Participated, Technically", reason: "For being in the room, or near it." },
  { id: "on-time", title: "On Time, Once", reason: "We all remember where we were." },
  { id: "soak", title: "Excellence in Letting It Soak", reason: "Day nine. Still going." },
  { id: "about-to", title: "Most Likely to Be Just About to Do It", reason: "For being so close, every time we asked." },
  { id: "carry", title: "Lifetime Achievement in Watching Others Carry Things", reason: "For being there with a kind word and no hands." },
  { id: "sorry", title: "Best Apology Containing the Word \"If\"", reason: "We're sorry if you feel honored." },
  { id: "feedback", title: "Courage in the Face of Feedback", reason: "For hearing it, nodding, and changing nothing." },
  { id: "parking", title: "Creative Parking, First Place", reason: "And second place. And part of third." },
  { id: "advice", title: "Advice Nobody Asked For, Gold Level", reason: "We've written it all down somewhere." }
];

const VERDICTS = [
  { id: "nice", upTo: 4, title: "Suspiciously Nice", text: "Nobody picks that many healthy answers. We'll pretend to believe you, and you'll pretend not to notice.", reason: "For a set of answers we have chosen to believe." },
  { id: "simmering", upTo: 10, title: "Politely Simmering", text: "You say it's fine, and about half the time it is. The other half, somebody hears a cabinet close.", reason: "For keeping the lid on, mostly." },
  { id: "professional", upTo: 16, title: "Professionally Fine", text: "You've never raised your voice in your life. You've never needed to. People just feel a draft.", reason: "For never once saying what the matter was." },
  { id: "last-word", upTo: 21, title: "Per My Last Everything", text: "You didn't take this quiz. You left it a note. We'd say more, but we know you're keeping a list.", reason: "For keeping a list, and mentioning that there's a list." }
];

function findAward(id) {
  return [...AWARDS, ...VERDICTS].find(award => award.id === id);
}

function ownAward(title) {
  return { id: "own", title, reason: "For reasons everyone already knows." };
}
