import { KeyValueStringPairs, Product } from "../Types/interfaces";
import { productCatalog } from "../../shared/pricing";

import houseFull1 from "../assets/ProductImages/House/House-Full/1.webp";
import houseFull2 from "../assets/ProductImages/House/House-Full/2.webp";
import houseFull3 from "../assets/ProductImages/House/House-Full/3.webp";
import houseFull4 from "../assets/ProductImages/House/House-Full/4.webp";
import houseFull5 from "../assets/ProductImages/House/House-Full/5.webp";
import houseFull6 from "../assets/ProductImages/House/House-Full/6.webp";
import houseFull7 from "../assets/ProductImages/House/House-Full/7.webp";
import houseFull8 from "../assets/ProductImages/House/House-Full/8.webp";
import houseFull9 from "../assets/ProductImages/House/House-Full/9.webp";
import houseFull10 from "../assets/ProductImages/House/House-Full/10.webp";
import houseFull11 from "../assets/ProductImages/House/House-Full/11.webp";
import houseFull12 from "../assets/ProductImages/House/House-Full/12.webp";
import houseFull13 from "../assets/ProductImages/House/House-Full/13.webp";
import houseFull14 from "../assets/ProductImages/House/House-Full/14.webp";



import houseFront1 from "../assets/ProductImages/House/House-Front/1.webp";
import houseFront2 from "../assets/ProductImages/House/House-Front/2.webp";
import houseFront3 from "../assets/ProductImages/House/House-Front/3.webp";
import houseFront4 from "../assets/ProductImages/House/House-Front/4.webp";
import houseFront5 from "../assets/ProductImages/House/House-Front/5.webp";
import houseFront6 from "../assets/ProductImages/House/House-Front/6.webp";
import houseFront7 from "../assets/ProductImages/House/House-Full/4.webp";
import houseFront8 from "../assets/ProductImages/House/House-Full/5.webp";

import cardHolder1 from "../assets/ProductImages/Miscellaneous/CardHolder/acc1.webp";
import cardHolder2 from "../assets/ProductImages/Miscellaneous/CardHolder/acc2.webp";
import cardHolder3 from "../assets/ProductImages/Miscellaneous/CardHolder/acc3.webp";
import cardHolder4 from "../assets/ProductImages/Miscellaneous/CardHolder/acc4.webp";

import k1 from "../assets/ProductImages/Miscellaneous/Keychains/k1.webp";
import k2 from "../assets/ProductImages/Miscellaneous/Keychains/k2.webp";
import k3 from "../assets/ProductImages/Miscellaneous/Keychains/k3.webp";
import k4 from "../assets/ProductImages/Miscellaneous/Keychains/k4.webp";
import k5 from "../assets/ProductImages/Miscellaneous/Keychains/k5.webp";
import k6 from "../assets/ProductImages/Miscellaneous/Keychains/k6.webp";


import poster from "../assets/Main/Hero/home-bg.webp"
export const videoPath = "/videos/home-video.mp4";
export const posterPath = poster;

// Prices come from the shared pricing catalog (the same source the Netlify
// Functions use) so there is exactly one place order money is defined.
const catalogEntryFor = (productId: string) => {
  const entry = productCatalog.find((product) => product.productId === productId);
  if (!entry) throw new Error(`Missing shared catalog entry for product ${productId}`);
  return entry;
};

const basePriceFor = (productId: string) => catalogEntryFor(productId).variants[0].unitPriceCents / 100;

const optionsFor = (productId: string) => {
  const entry = catalogEntryFor(productId);
  if (entry.variantKind !== "option") return undefined;
  return entry.variants.map((variant) => ({
    option: variant.label as string,
    price: variant.unitPriceCents / 100,
    skuId: variant.skuId,
  }));
};

const bulkOptionsFor = (productId: string) => {
  const entry = catalogEntryFor(productId);
  if (entry.variantKind !== "bulk") return undefined;
  return entry.variants.map((variant) => ({
    option: variant.label as number,
    price: variant.unitPriceCents / 100,
    skuId: variant.skuId,
  }));
};

const commonCustomizations: KeyValueStringPairs[] = [
  { key: "Color of Holder", value: "" },
  { key: "Color of Letterings", value: "" },
  { key: "Custom Lettering (OR DM us your logo)", value: "" },
];

const Product1: Product = {
  name: "Replica House - Full House",
  price: basePriceFor("1"),
  shortDetails: [],
  options: optionsFor("1"),
  specs: [
    { key: "Style", value: "Full house replica" },
    { key: "Size range", value: "6in - 16in (max dimension)" },
    { key: "Finish", value: "Full color print" },
  ],
  details: [
    "Calling all HOME OWNERS, REALTORS, AND LOAN OFFICERS.This is the perfect opportunity to gift a 3D-printed version of a house just sold or bought. This unique gift will help you stand out from your competition and which makes you more likely to attract and retain customers.",
    "Model size varies. 6in maximum dimension - 16in maximum dimension in all directions. (If you would like something larger, please message us for a quote)",
    "If the model includes a higher level of detail, we will message you a quote with a final price. Prices vary from $175 - $450.",
    "his is a completely custom service, so you are paying for modeling of the structure, printing, regular updates, and excellent communication",
    "The printed houses are in color. However, colors are limited. We will send you the renderings of the house with the exact tone of colors that will be used. You can approve the colors at this step in the process.",
  ],
  images: [
    houseFull12,
    houseFull1,
    houseFull3,
    houseFull4,
    houseFull5,
    houseFull6,
    houseFull7,
    houseFull8,
    houseFull9,
    houseFull10,
    houseFull11,
    houseFull2,
    houseFull13,
    houseFull14,
  ],
  desc: "3D Printed Replica of Your House - Full House! Customized and Personalized Models, New Home, Personal Gift, Real Estate Agent",
  quantity: 1,
  id: 1,
  type: "Model-House",
  learnMoreLink: "/products/1",
};

const Product2: Product = {
  name: "Replica House - Front Facade",
  price: basePriceFor("2"),
  shortDetails: [],
  options: optionsFor("2"),
  specs: [
    { key: "Style", value: "Front facade only" },
    { key: "Size", value: "Up to 10in (max dimension)" },
    { key: "Finish", value: "Full color print" },
  ],
  details: [
    "This product is solely the front facade of your house. If you would like your full house printed please see our product named 3D Printed Your House - Full House!",
    "Calling all HOME OWNERS, REALTORS, AND LOAN OFFICERS. This is the perfect opportunity to gift a 3D-printed version of a house just sold or bought. This unique gift will help you stand out from your competition and which makes you more likely to attract and retain customers.",
    "Model size varies. 10in maximum in all directions. (If you would like something larger, please message us for a quote)",
    "This is a completely custom service, so you are paying for modeling of the structure, printing, regular updates, and excellent communication.",
    "The printed houses are in color. However, colors are limited. We will send you the renderings of the house with the exact tone of colors that will be used. You can approve the colors at this step in the process.",
  ],
  images: [
    houseFront1,
    houseFront2,
    houseFront3,
    houseFront4,
    houseFront5,
    houseFront6,
    houseFront7,
    houseFront8,
  ],
  desc: "FRONT FACADE - 3D-PRINTED REPLICA OF YOUR HOUSE",
  quantity: 1,
  id: 2,
  type: "Model-House",
  learnMoreLink: "/products/2",
};

const Product3: Product = {
  name: "Business Card Holder",
  price: basePriceFor("3"),
  shortDetails: ["Business Card Holder, Personalized Business Cards Holder Custom Logo"],
  requiredCustomizations: commonCustomizations,
  specs: [
    { key: "Material", value: "PLA" },
    { key: "Dimensions", value: "4in x 5in x 2in" },
    { key: "Capacity", value: "~25 business cards" },
    { key: "Lead time", value: "7-10 business days" },
  ],
  details: [
    "Customizing is simple!",
    "1. Please specify in the personalization section which Primary Color (base) you would like!",
    "2. Message us or email us (print3Dverse@gmail.com) with the personalization/logo you want and we will send you the mock-up of the design to confirm your approval.",
    "Holds about 25 business cards.",
    "2 piece stand, PLA Material, 4 inches x 5 inches x 2 inches",
    "Lead time for custom orders is around 7-10 days for manufacturing!",
    "Plastic has natural imperfections",
  ],
  images: [cardHolder1, cardHolder2, cardHolder3, cardHolder4],
  desc: "Personalize your Business card holder.",
  quantity: 1,
  id: 3,
  type: "Miscellaneous",
  learnMoreLink: "/products/3",
};

const keyChain: Product = {
  name: "Unique Custom Signature Keychain - With your Logo",
  price: basePriceFor("4"),
  bulkOptions: bulkOptionsFor("4"),
  shortDetails: [
    "Custom Keychains are small, circular accessories made from a durable piece that is commonly used to hold keys.",
    "Unique Backpack Keychain is a popular item due to its simplicity and versatility, and Aesthetic Safety Keychain can be used for personal use or given to your friends.",
  ],
  requiredCustomizations: commonCustomizations,
  specs: [
    { key: "Material", value: "PLA (Polylactic acid)" },
    { key: "Size", value: "1.5in x 1.5in (varies by customization)" },
    { key: "Engraving", value: "Double-sided available" },
  ],
  details: [
    "Custom Keychains with a message, date, name or coordinate for a gift that is both sweet and practical.",
    "Personalize Keychain, it is sure to be a special charm they will treasure for many moments to come. Double-sided engravings are also available for double the sweet sentiments.",
    "Send these out as giveaways to your subscribers/customers to show off and advertise your brand. It's like a walking advertisement! Or just gain style points walking around with your logo on your keychain or backpack! Our design team will work with you to come up with the perfect unique design that you want to show off!",
    "This Custom Keychains is designed exactly how you want it!",
    "Material: PLA (Polylactic acid)",
    "Size: Typically 1.5in. x 1.5in. (varies on customization)",
    "After placing your order:",
    "- Send us your logo and we will send you a mock-up of how the keychains will come out.",
    "- You comment or approve the rendering",
    "- We go into production and ship out ASAP!",
  ],
  images: [k1, k2, k3, k4, k5, k6],
  desc: "Your Personalized Keychain",
  quantity: 1,
  id: 4,
  type: "Miscellaneous",
  learnMoreLink: "/products/4",
};

export const products: Product[] = [Product1, Product2, Product3, keyChain];

// TEMPORARY: a 1-cent item for testing a real payment. It's left out of
// `products`, so shoppers never see it listed; only /products/99 opens it.
// Remove after the test.
const testProduct: Product = {
  name: "Checkout Test - Do Not Buy",
  price: basePriceFor("99"),
  requiredCustomizations: commonCustomizations,
  shortDetails: ["For testing the store's checkout. Nothing will be made or shipped."],
  details: ["Please don't buy this item. It is only here to test payments."],
  images: [cardHolder1],
  desc: "Checkout test",
  quantity: 1,
  id: 99,
  type: "Miscellaneous",
  learnMoreLink: "/products/99",
};

export const findProduct = (id: number): Product | undefined =>
  [...products, testProduct].find((product) => product.id === id);
