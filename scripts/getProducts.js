const getProducts = async ({ products, country }) => {
  let fetchUrl = "https://www.buckedup.com/product/json/detail?product_id=";
  // let fetchUrl = "https://webhook-processor-production-4aa3.up.railway.app/webhook/dev-us-main?product_id=";
  const fetchApi = async (id, upcharge) => {
    let url = `${fetchUrl}${id}`;
    //if (country && country !== "us") url = url + `&country=${country}`;
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Product ${id}: HTTP ${response.status}.`);
      const data = await response.json();
      if (!data || !data.product) throw new Error(`Product ${id}: no product in response.`);
      data.product.upcharge = upcharge || 0;
      return data.product;
    } catch (error) {
      // Skip a product that fails, so one bad product does not break the whole page.
      console.warn(`Build Stack: product ${id} skipped.`, error);
      return null;
    }
  };
  const data = await Promise.all(products.map((product) => fetchApi(product.id, product.upcharge)));
  return data.filter(Boolean);
};

export default getProducts
