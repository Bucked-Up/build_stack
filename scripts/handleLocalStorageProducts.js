import getProducts from "./getProducts.js";

// Option value ids of the stack product. Checkout adds each stack pick as one of these values.
const getStackValueIds = async (stackId) => {
  try {
    const response = await fetch(`https://www.buckedup.com/product/json/detail?product_id=${stackId}`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    return new Set(data.product.options.flatMap((option) => option.values.filter((value) => value.in_stock !== false).map((value) => String(value.id))));
  } catch (error) {
    console.warn(`Build Stack: stack product ${stackId} did not load; products are not filtered.`, error);
    return null;
  }
};

// Keep only the flavors that checkout can add to the stack, and drop products that have none.
const keepCheckoutReady = (products, stackValueIds) => {
  if (!stackValueIds) return products;
  return products.filter((prod) => {
    if (!prod.options[0]) {
      console.warn(`Build Stack: product ${prod.id} skipped, it is not an option of the stack product.`);
      return false;
    }
    prod.options[0].values = prod.options[0].values.filter((value) => stackValueIds.has(String(value.id)));
    if (!prod.options[0].values.length) {
      console.warn(`Build Stack: product ${prod.id} skipped, none of its flavors are options of the stack product.`);
      return false;
    }
    return true;
  });
};

const handleLocalStorageProducts = async ({ categories, timestamp, stackId }) => {
  const cacheKey = "stackProductsv3";
  const cachedData = JSON.parse(localStorage.getItem(cacheKey));
  if (cachedData && Date.now() - cachedData.timestamp < timestamp) return cachedData.data;
  const stackValueIds = await getStackValueIds(stackId);
  const data = await Promise.all(
    categories.map(async (category) => {
      const products = keepCheckoutReady(await getProducts({ products: category.products }), stackValueIds);
      return { products, title: category.title, secondaryTitle: category.secondaryTitle };
    })
  );
  localStorage.setItem(
    cacheKey,
    JSON.stringify({
      data: data,
      timestamp: Date.now(),
    })
  );
  return data;
};

export default handleLocalStorageProducts;
