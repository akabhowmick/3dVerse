const orderPlacement = [
  "Select the product variation that you are purchasing.",
  "Add your photo at checkout, before you pay. Please make sure to follow any photo guidelines to ensure the best quality print.",
  "To personalize your house with text underneath, please add what you would like personalized in the personalization section. 100-character limit.",
];

const orderProcessing = [
  "Upload photos of the house. (see details below)",
  "We'll review your photos and reach out to you if it's not sufficient for modeling. We may ask for a higher-quality photo or suggest an alternative image/angles that will work better.",
  "Once we've received a suitable image, we'll produce a rendering of how the finished product will come out for you to approve.",
  "Once the rendering is approved we will begin production of the final product to ship to you. This process typically takes several days to weeks, so be sure to check the estimated delivery date provided when you place the order.",
];

const photoGuidelines = [
  "Choose a high-resolution photo of all important angles.",
  "Ensure the subject is centered and in focus.",
];

const howToUploadPhoto = [
  "The easiest way is to add it at checkout, before you pay.",
  "You can upload it through our Google form --> https://forms.gle/YVNVY2w3wCk7m8gD6",
  "You can also send us the photos by email (print3Dverse@gmail.com) or through Etsy Message.",
  "You can upload it through our website --> https://www.print3Dverse.com/upload-image",
];

const returnPolicy = [
  "Our custom houses are personalized to your preferences, so unfortunately, we are unable to accept returns or offer refunds.",
  "However, if there is a production defect, please contact us and we'll be happy to provide a free replacement.",
];

// Shown on the product page under "How ordering works". `ordered` groups
// are sequential steps and render as a numbered list.
export const fullDetailedDetails: { title: string; ordered: boolean; items: string[] }[] = [
  { title: "Placing your order", ordered: true, items: orderPlacement },
  { title: "What happens next", ordered: true, items: orderProcessing },
  { title: "Photo guidelines", ordered: false, items: photoGuidelines },
  { title: "Sending us your photos", ordered: false, items: howToUploadPhoto },
  { title: "Returns", ordered: false, items: returnPolicy },
];

export const initialUserValues = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  addressLine1: "",
  city: "",
  state: "",
  country: "",
  zipCode: "",
};

// The six newest 4- and 5-star reviews on our Etsy shop as of Jan 1, 2027,
// copied word for word (typos included), newest first. Never edit the wording.
// This is a selection, so the carousel says so and links to every review.
export const reviewTexts = [
  {
    name: "Ashir",
    date: "Nov 25, 2026",
    review: "Great product. Love the details that we're put into it. Light The Beam!",
    id: 1,
  },
  {
    name: "Ryan",
    date: "Nov 29, 2025",
    review: "VERY RESPONSIVE! A ,CLASS ACT!",
    id: 2,
  },
  {
    name: "Etsy buyer",
    date: "Feb 14, 2025",
    review: "Great detail, had 3 houses done",
    id: 3,
  },
  {
    name: "Frank",
    date: "Dec 16, 2024",
    review:
      "Always great customer service. Christian is devoted to making sure the customer is satisfied with the end product.",
    id: 4,
  },
  {
    name: "Frank",
    date: "Sep 20, 2024",
    review:
      "Another quality building from Christian. He gets me the product that I need every time..! Well done...! Thanks..!!",
    id: 5,
  },
  {
    name: "Pamala",
    date: "Aug 14, 2024",
    review: "* Easy to work with * Great communication * On time * Fair price * Quality product",
    id: 6,
  },
];

export const companyName = "Print3Dverse";
export const companyTagline =
  "Bringing innovation to life with advanced 3D printing";
