/* The only file to edit for prices, the coupon and checkout.
   The checkout program on AWS holds its own copy of the prices and the coupon.
   If you change them here, change them there too: the program decides what is charged.
   While checkout is empty, the cart works but says that checkout opens soon. */
window.UNFAIR = {
  prices: {
    IN: { label: "India (₹)",                   sign: "₹",    pack: 499, full: 6999, locale: "en-IN" },
    AE: { label: "UAE (AED)",                   sign: "AED ", pack: 139, full: 899,  locale: "en-US" },
    US: { label: "US and everywhere else ($)", sign: "$",    pack: 39,  full: 249,  locale: "en-US" }
  },
  coupons: { PICK5: { off: 20, min: 5 } },
  checkout: "https://br6q7zt6bivlycayu7iv6hufai0dhnwp.lambda-url.ap-southeast-2.on.aws/checkout",
  payIn: ["IN"], // regions that can pay. The checkout program has its own list too.
  items: {
    "cold-open": [
        "Book Sales Calls with Cold Email",
        "img/cold-open.jpg"
    ],
    "start-client-chats-on-linkedin-without-getting-banned": [
        "Start Client Chats on LinkedIn, Without Getting Banned",
        "img/c-start-client-chats-on-linkedin-without-getting-banned.svg"
    ],
    "get-meetings-from-cold-calls": [
        "Get Meetings from Cold Calls",
        "img/c-get-meetings-from-cold-calls.svg"
    ],
    "get-leads-with-a-free-tool-or-guide": [
        "Get Leads with a Free Tool or Guide",
        "img/c-get-leads-with-a-free-tool-or-guide.svg"
    ],
    "get-demo-requests-from-google-and-linkedin-ads": [
        "Get Demo Requests from Google and LinkedIn Ads",
        "img/c-get-demo-requests-from-google-and-linkedin-ads.svg"
    ],
    "get-enquiries-from-linkedin-posts": [
        "Get Enquiries from LinkedIn Posts",
        "img/c-get-enquiries-from-linkedin-posts.svg"
    ],
    "win-one-big-client-with-a-personal-campaign": [
        "Win One Big Client with a Personal Campaign",
        "img/c-win-one-big-client-with-a-personal-campaign.svg"
    ],
    "first-pitch": [
        "Turn First Meetings into Second Meetings",
        "img/first-pitch.jpg"
    ],
    "send-proposals-that-get-signed": [
        "Send Proposals That Get Signed",
        "img/c-send-proposals-that-get-signed.svg"
    ],
    "turn-one-happy-client-into-five-sales-assets": [
        "Turn One Happy Client into Five Sales Assets",
        "img/c-turn-one-happy-client-into-five-sales-assets.svg"
    ],
    "come-home-from-a-trade-show-with-booked-meetings": [
        "Come Home from a Trade Show with Booked Meetings",
        "img/c-come-home-from-a-trade-show-with-booked-meetings.svg"
    ],
    "know-which-deals-will-close-this-month": [
        "Know Which Deals Will Close This Month",
        "img/c-know-which-deals-will-close-this-month.svg"
    ],
    "get-renewals-and-referrals-from-current-clients": [
        "Get Renewals and Referrals from Current Clients",
        "img/c-get-renewals-and-referrals-from-current-clients.svg"
    ],
    "cut-your-cost-per-delivery": [
        "Cut Your Cost per Delivery",
        "img/c-cut-your-cost-per-delivery.svg"
    ],
    "get-your-first-100-orders": [
        "Get Your First 100 Orders",
        "img/c-get-your-first-100-orders.svg"
    ],
    "ad-money": [
        "Find an Ad That Makes Profit",
        "img/ad-money.jpg"
    ],
    "turn-more-visitors-into-buyers": [
        "Turn More Visitors into Buyers",
        "img/c-turn-more-visitors-into-buyers.svg"
    ],
    "recover-abandoned-carts-on-whatsapp-and-email": [
        "Recover Abandoned Carts on WhatsApp and Email",
        "img/c-recover-abandoned-carts-on-whatsapp-and-email.svg"
    ],
    "cut-cash-on-delivery-returns": [
        "Cut Cash-on-Delivery Returns",
        "img/c-cut-cash-on-delivery-returns.svg"
    ],
    "get-more-second-orders": [
        "Get More Second Orders",
        "img/c-get-more-second-orders.svg"
    ],
    "get-sales-from-small-influencers": [
        "Get Sales from Small Influencers",
        "img/c-get-sales-from-small-influencers.svg"
    ],
    "make-10-reels-in-a-day-with-just-a-phone": [
        "Make 10 Reels in a Day with Just a Phone",
        "img/c-make-10-reels-in-a-day-with-just-a-phone.svg"
    ],
    "worth-following": [
        "Plan a Month of Instagram in One Afternoon",
        "img/worth-following.jpg"
    ],
    "rank-higher-on-amazon-and-flipkart": [
        "Rank Higher on Amazon and Flipkart",
        "img/c-rank-higher-on-amazon-and-flipkart.svg"
    ],
    "run-a-sale-without-losing-your-profit": [
        "Run a Sale Without Losing Your Profit",
        "img/c-run-a-sale-without-losing-your-profit.svg"
    ],
    "change-your-packaging-without-losing-buyers": [
        "Change Your Packaging Without Losing Buyers",
        "img/c-change-your-packaging-without-losing-buyers.svg"
    ],
    "morning-numbers": [
        "Build a Daily Numbers Dashboard in an Hour",
        "img/morning-numbers.jpg"
    ],
    "found-first": [
        "Get Your Business Named by Google and ChatGPT",
        "img/found-first.jpg"
    ],
    "say-it-once": [
        "Get a Clear Yes from Senior People",
        "img/say-it-once.jpg"
    ],
    "good-eye": [
        "Get Good Designs Without Being a Designer",
        "img/good-eye.jpg"
    ]
}
};
