/* The only file to edit for prices and payment links.
   Paste a payment link between the quotes and that item goes on sale in that region.
   While a link is empty, the button opens an order summary that says checkout opens soon. */
window.UNFAIR = {
  prices: {
    IN: { label: "India (₹)",  pack: "₹999",    full: "₹499" },
    AE: { label: "UAE (AED)",  pack: "AED 139", full: "AED 69" },
    US: { label: "US and everywhere else ($)", pack: "$39", full: "$19" }
  },
  links: {
    "full-set":         { IN: "", AE: "", US: "" },
    "morning-numbers":  { IN: "", AE: "", US: "" },
    "first-pitch":      { IN: "", AE: "", US: "" },
    "found-first":      { IN: "", AE: "", US: "" },
    "cold-open":        { IN: "", AE: "", US: "" },
    "ad-money":         { IN: "", AE: "", US: "" },
    "say-it-once":      { IN: "", AE: "", US: "" },
    "good-eye":         { IN: "", AE: "", US: "" },
    "worth-following":  { IN: "", AE: "", US: "" }
  }
};
