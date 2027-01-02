/**
 * The picture of each library recipe: one plain studio look for all of them, the dish cut out so it sits
 * on the tile's own colour in light and dark. Made with AI for Sláinte, and said so on the recipe.
 */
import appleOatCrumble from "@/assets/recipes/apple-oat-crumble.webp.asset.json";
import applePorridge from "@/assets/recipes/apple-porridge.webp.asset.json";
import avocadoEggBowl from "@/assets/recipes/avocado-egg-bowl.webp.asset.json";
import bananaPeanutOatCookies from "@/assets/recipes/banana-peanut-oat-cookies.webp.asset.json";
import beanLemonDip from "@/assets/recipes/bean-lemon-dip.webp.asset.json";
import beefCabbageStirfry from "@/assets/recipes/beef-cabbage-stirfry.webp.asset.json";
import berrySmoothie from "@/assets/recipes/berry-smoothie.webp.asset.json";
import brownSodaBread from "@/assets/recipes/brown-soda-bread.webp.asset.json";
import cauliflowerCoconutCurry from "@/assets/recipes/cauliflower-coconut-curry.webp.asset.json";
import chickenLeekTraybake from "@/assets/recipes/chicken-leek-traybake.webp.asset.json";
import chickpeaSpinachStew from "@/assets/recipes/chickpea-spinach-stew.webp.asset.json";
import cinnamonCocoa from "@/assets/recipes/cinnamon-cocoa.webp.asset.json";
import colcannonEggs from "@/assets/recipes/colcannon-eggs.webp.asset.json";
import haddockLeekChowder from "@/assets/recipes/haddock-leek-chowder.webp.asset.json";
import lambBarleyStew from "@/assets/recipes/lamb-barley-stew.webp.asset.json";
import lentilCarrotSoup from "@/assets/recipes/lentil-carrot-soup.webp.asset.json";
import mushroomBarley from "@/assets/recipes/mushroom-barley.webp.asset.json";
import mushroomSpinachOmelette from "@/assets/recipes/mushroom-spinach-omelette.webp.asset.json";
import musselsTomatoGarlic from "@/assets/recipes/mussels-tomato-garlic.webp.asset.json";
import porkAppleCabbage from "@/assets/recipes/pork-apple-cabbage.webp.asset.json";
import rhubarbYogurtPots from "@/assets/recipes/rhubarb-yogurt-pots.webp.asset.json";
import salmonCauliflowerMash from "@/assets/recipes/salmon-cauliflower-mash.webp.asset.json";
import smokedSalmonEggs from "@/assets/recipes/smoked-salmon-eggs.webp.asset.json";
import turkeyBeanChilli from "@/assets/recipes/turkey-bean-chilli.webp.asset.json";

const PHOTOS: Record<string, { url: string }> = {
  "apple-oat-crumble": appleOatCrumble,
  "apple-porridge": applePorridge,
  "avocado-egg-bowl": avocadoEggBowl,
  "banana-peanut-oat-cookies": bananaPeanutOatCookies,
  "bean-lemon-dip": beanLemonDip,
  "beef-cabbage-stirfry": beefCabbageStirfry,
  "berry-smoothie": berrySmoothie,
  "brown-soda-bread": brownSodaBread,
  "cauliflower-coconut-curry": cauliflowerCoconutCurry,
  "chicken-leek-traybake": chickenLeekTraybake,
  "chickpea-spinach-stew": chickpeaSpinachStew,
  "cinnamon-cocoa": cinnamonCocoa,
  "colcannon-eggs": colcannonEggs,
  "haddock-leek-chowder": haddockLeekChowder,
  "lamb-barley-stew": lambBarleyStew,
  "lentil-carrot-soup": lentilCarrotSoup,
  "mushroom-barley": mushroomBarley,
  "mushroom-spinach-omelette": mushroomSpinachOmelette,
  "mussels-tomato-garlic": musselsTomatoGarlic,
  "pork-apple-cabbage": porkAppleCabbage,
  "rhubarb-yogurt-pots": rhubarbYogurtPots,
  "salmon-cauliflower-mash": salmonCauliflowerMash,
  "smoked-salmon-eggs": smokedSalmonEggs,
  "turkey-bean-chilli": turkeyBeanChilli,
};

/** A full address the phone can load, or null when a recipe has no picture yet. */
export function recipePhoto(id: string): string | null {
  const photo = PHOTOS[id];
  return photo ? new URL(photo.url, "https://tryslainte.ie").toString() : null;
}
