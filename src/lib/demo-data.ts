import type { GuestInviteData, WeddingCardData } from "./types";

export const DEMO_CARD: WeddingCardData = {
  id: "demo-card",
  groom: "आदित्य शर्मा",
  bride: "अनन्या वर्मा",
  groom_family: "श्रीमती मीरा एवं श्री राजेश शर्मा परिवार",
  bride_family: "श्रीमती कविता एवं श्री सुरेश वर्मा परिवार",
  language: "hi",
  paid: true,
  events: [
    {
      name: "हल्दी एवं मेहंदी (Haldi & Mehendi)",
      date: "14 Feb 2027",
      time: "11:00 AM",
      venue: "शर्मा निवास लॉन, सिविल लाइन्स, जयपुर",
      map_url: "https://maps.google.com/?q=Civil+Lines+Jaipur",
    },
    {
      name: "संगीत संध्या (Sangeet Evening)",
      date: "14 Feb 2027",
      time: "7:00 PM",
      venue: "सूर्यमहल बैंक्वेट, एम.आई. रोड, जयपुर",
      map_url: "https://maps.google.com/?q=MI+Road+Jaipur",
    },
    {
      name: "शुभ विवाह एवं प्रीतिभोज (Wedding & Reception)",
      date: "15 Feb 2027",
      time: "7:30 PM",
      venue: "रॉयल हेरिटेज पैलेस, आमेर रोड, जयपुर",
      map_url: "https://maps.google.com/?q=Amer+Road+Jaipur",
    },
  ],
};

export const DEMO_GUEST: GuestInviteData = {
  slug: "demo-guest",
  name: "राजीव गुप्ता",
  rsvp: null,
  head_count: null,
};
