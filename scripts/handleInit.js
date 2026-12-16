import createSelectedProduct from "./dom/createSelectedProduct.js";
import handlePrice from "./handlePrice.js";
import handleProdButton from "./handleProdButton.js";
import handleStep from "./handleStep.js";

const handleInit = () => {
  const currentStackProducts = JSON.parse(localStorage.getItem("stack_productsv2"));
  const currentExcessProducts = JSON.parse(localStorage.getItem("stack_excess_productsv2"));
  const choosenFormula = localStorage.getItem("stack_choosen_formulav2")
  const choosenFormulaEl = choosenFormula && document.querySelector(`[formula-id='${choosenFormula}']`);
  if (choosenFormula && !choosenFormulaEl) localStorage.removeItem("stack_choosen_formulav2");
  if (choosenFormulaEl) {
    choosenFormulaEl.classList.add("stack--active");
    handleStep();
  }
  if (currentStackProducts){
    currentStackProducts.forEach((item) => {
      handleStep();
      createSelectedProduct({ prod: item.prod, value: item.value, isStack: true });
      handlePrice({ prod: item.prod, value: item.value, isStack: true });
    });
  }
  if (currentExcessProducts)
    currentExcessProducts.forEach((item) => {
      createSelectedProduct({ prod: item.prod, value: item.value });
      handleProdButton({ prod: item.prod, value: item.value });
      handlePrice({ prod: item.prod, value: item.value });
    });
};

export default handleInit;
