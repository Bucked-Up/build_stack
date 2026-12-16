import createFormulaCard from "./createFormulaCard.js";
import createProductCategory from "./createProductCategory.js";

const handleDom = ({ data, formulas }) => {
  const prodRow = document.querySelector(".stack--prod-row");
  const prodGrid = document.querySelector(".stack--products-grid");
  // Show only formulas whose product loaded; the card's "Select" button needs that product.
  const loadedIds = new Set((data[0]?.products || []).map((prod) => String(prod.id)));
  formulas
    .filter((formula) => loadedIds.has(String(formula.id)))
    .forEach((formula) => {
      prodGrid.appendChild(createFormulaCard(formula));
    });
  data.forEach((category, i) =>
    prodRow.appendChild(
      createProductCategory({
        title: category.title,
        secondaryTitle: category.secondaryTitle,
        data: category.products,
        hasFormulas: i === 0,
      })
    )
  );
};

export default handleDom;
