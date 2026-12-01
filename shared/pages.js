export const pages = {
  home: {
    path: "/",
    label: "Home",
    title: "Pakistani Matchmaking for Individuals and Families",
    description:
      "Explore private rishta introductions for Pakistanis at home and abroad, from a personal consultation to a first family meeting.",
    heading: "Two hearts. One beginning.",
    intro:
      "Thoughtful, personal matchmaking for Pakistanis at home and abroad. A meaningful rishta begins with a conversation.",
    body: "",
  },
  services: {
    path: "/services",
    label: "Services",
    title: "Pakistani Matchmaking Services",
    description:
      "Compare personal matchmaking, family introductions and overseas rishta support. Find the right starting point for your circumstances.",
    heading: "Find your own path.",
    intro:
      "Choose the kind of support that fits your life and the people you want beside you.",
    body: "",
  },
  about: {
    path: "/about",
    label: "About",
    title: "Our Approach to Private Rishta Introductions",
    description:
      "Learn how a guided introduction can respect your preferences, involve family by choice and give both people time to decide.",
    heading: "A little more personal.",
    intro:
      "A rishta begins with two people. Our approach makes room for their families, their hopes, and their own choices.",
    body: "",
  },
  contact: {
    path: "/contact",
    label: "Contact",
    title: "Contact the Matchmaking Bureau",
    description:
      "Find contact details, office hours and WhatsApp enquiries for personal, family and overseas matchmaking.",
    heading: "Begin with hello.",
    intro: "Tell us a little about the introduction you have in mind.",
    body: "",
  },
  personal: {
    path: "/services/personal-matchmaking",
    label: "Personal matchmaking",
    title: "Personal Matchmaking for Pakistanis",
    description:
      "Prepare for a private rishta consultation. Explore compatibility, decide what to share, and choose whether to take an introduction further.",
    heading: "Personal matchmaking",
    intro:
      "Start with the life you picture for yourself. A private conversation gives you room to describe the things a biodata form often misses.",
    body: "Before a first conversation, write down three things that shape your week. They might be your working hours, time spent with parents, or plans for further study. A concrete example helps someone understand what a compatible routine would look like.\n\nSeparate the preferences you could discuss from the commitments you already have. If staying near a parent matters, explain what that means in practice. Decide what information can be shared at an introduction and what you prefer to discuss yourself.",
  },
  family: {
    path: "/services/family-introductions",
    label: "Family introductions",
    title: "Family-Assisted Rishta Introductions",
    description:
      "Plan a family-assisted introduction with clear roles for parents and siblings, a shared first meeting, and space for the individual’s decision.",
    heading: "Family introductions",
    intro:
      "Include the people whose judgement you trust. Agree on their role early so the person seeking a partner has a clear voice.",
    body: "Before contacting another family, agree who will coordinate the conversation. One person might arrange a time while the person seeking a partner decides what to share. Keeping those roles clear makes it easier to avoid mixed messages.\n\nFor the first meeting, ask both sides who they would like present. A short conversation over tea may feel easier than a large gathering. Afterwards, give each person space to reflect privately before anyone arranges another meeting.",
  },
  overseas: {
    path: "/services/overseas-matchmaking",
    label: "Overseas matchmaking",
    title: "Matchmaking for Overseas Pakistanis",
    description:
      "Plan introductions across Pakistan and the diaspora. Discuss time zones, relocation, family involvement and the practicalities of a first video call.",
    heading: "Overseas matchmaking",
    intro:
      "When two people live in different countries, a useful introduction starts with a practical conversation about distance.",
    body: "Include your city and time zone in your first enquiry, along with two windows when you can talk. If relatives in Pakistan would like to join, check the time for everyone before scheduling the call.\n\nDiscuss where each person imagines living and which arrangements are already fixed. Work commitments, travel budgets and caring responsibilities can shape a decision as much as a shared background. A first video call is a chance to hear those realities directly.",
  },
};
for (const page of Object.values(pages)) page.image = "/assets/couple.webp";
pages.family.image = "/assets/family-tea.webp";
pages.about.image = "/assets/family-tea.webp";
pages.overseas.image = "/assets/invitation.webp";
export const editableFields = [
  "title",
  "description",
  "heading",
  "intro",
  "body",
  "image",
  "keywords",
  "reviews",
];
export function initialContent(key) {
  return Object.fromEntries(
    editableFields.map((field) => [field, pages[key][field] ?? ""]),
  );
}
export function validContent(s) {
  if (!s || typeof s !== "object") return false;
  return (
    Object.keys(s).length === editableFields.length &&
    editableFields.every((k) => typeof s[k] === "string") &&
    ["title", "description", "heading", "intro"].every((k) => s[k].trim()) &&
    s.title.length <= 120 &&
    s.description.length <= 320 &&
    s.heading.length <= 140 &&
    s.intro.length <= 900 &&
    s.reviews.length <= 4000 &&
    s.body.length <= 10000 &&
    s.keywords.length <= 1000 &&
    keywordList(s.keywords).length <= 12 &&
    keywordList(s.keywords).every((tag) => tag.length <= 80) &&
    [
      "/assets/couple.webp",
      "/assets/family-tea.webp",
      "/assets/invitation.webp",
    ].includes(s.image)
  );
}

export function keywordList(value = "") {
  const unique = new Map();
  for (const phrase of value.split(/[,،\n]/u)) {
    const tag = phrase.normalize("NFC").trim().replace(/\s+/gu, " ");
    if (tag && !unique.has(tag.toLowerCase()))
      unique.set(tag.toLowerCase(), tag);
  }
  return [...unique.values()];
}
