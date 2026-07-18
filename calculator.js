// Run the calculator code after the page content is loaded
document.addEventListener("DOMContentLoaded", function () {
  // Main display areas
  const currentCalculationDisplay = document.getElementById("current-calculation");
  const finalResultDisplay = document.getElementById("final-result");

  // Keyboard buttons
  const calculatorButtons = document.querySelectorAll(".key");

  // Sidebar category buttons and dropdowns
  const sidebarButtons = document.querySelectorAll(".sidebar-button");
  const sidebarDropdowns = document.querySelectorAll(".sidebar-dropdown");

  // Stores the current expression as a string
  let currentExpression = "";

  // Stores the last valid result
  let lastResult = "0";

  /**
   * Update the current calculation display.
   */
  function updateCurrentCalculationDisplay() {
    currentCalculationDisplay.textContent = currentExpression || "0";
  }

  /**
   * Update the final result display.
   */
  function updateFinalResultDisplay(value) {
    finalResultDisplay.textContent = value;
  }

  /**
   * Clear both display areas and reset the expression.
   */
  function clearAll() {
    currentExpression = "";
    lastResult = "0";
    updateCurrentCalculationDisplay();
    updateFinalResultDisplay("0");
  }

  /**
   * Remove the last character from the current expression.
   */
  function backspaceLastCharacter() {
    currentExpression = currentExpression.slice(0, -1);
    updateCurrentCalculationDisplay();

    if (currentExpression.trim() === "") {
      updateFinalResultDisplay("0");
    }
  }

  /**
   * Add a value to the current expression.
   */
  function appendToExpression(value) {
    currentExpression += value;
    updateCurrentCalculationDisplay();
  }

  /**
   * Replace symbols so JavaScript can calculate them.
   */
  function formatExpression(expression) {
    return expression
      .replace(/×/g, "*")
      .replace(/÷/g, "/")
      .replace(/−/g, "-")
      .replace(/%/g, "/100");
  }

  /**
   * Check whether the expression ends with an operator.
   */
  function endsWithOperator(expression) {
    return /[+\-*/.]$/.test(expression);
  }

  /**
   * Safely calculate the result without eval().
   */
  function calculateResult() {
    if (currentExpression.trim() === "") {
      updateFinalResultDisplay("0");
      return;
    }

    try {
      const formattedExpression = formatExpression(currentExpression);

      if (endsWithOperator(formattedExpression)) {
        updateFinalResultDisplay("Error");
        return;
      }

      const result = Function(`"use strict"; return (${formattedExpression})`)();

      if (result === undefined || Number.isNaN(result) || !Number.isFinite(result)) {
        updateFinalResultDisplay("Error");
        return;
      }

      lastResult = String(result);
      updateFinalResultDisplay(lastResult);
    } catch (error) {
      updateFinalResultDisplay("Error");
    }
  }

  /**
   * Handle special button actions.
   */
  function handleSpecialKey(keyText) {
    if (keyText === "C") {
      clearAll();
      return;
    }

    if (keyText === "⌫") {
      backspaceLastCharacter();
      return;
    }

    if (keyText === "=") {
      calculateResult();
      return;
    }

    if (keyText === "±") {
      if (currentExpression.startsWith("-")) {
        currentExpression = currentExpression.slice(1);
      } else if (currentExpression !== "") {
        currentExpression = "-" + currentExpression;
      }
      updateCurrentCalculationDisplay();
      return;
    }

    if (keyText === ".") {
      const parts = currentExpression.split(/[+\-*/×÷−]/);
      const lastPart = parts[parts.length - 1];

      if (!lastPart.includes(".")) {
        appendToExpression(".");
      }
      return;
    }

    if (keyText === "%") {
      appendToExpression("%");
      return;
    }
  }

  /**
   * Handle calculator button clicks.
   */
  function handleCalculatorButtonClick(event) {
    const button = event.currentTarget;
    const buttonText = button.textContent.trim();

    if (["C", "⌫", "=", "±", ".", "%"].includes(buttonText)) {
      handleSpecialKey(buttonText);
      return;
    }

    appendToExpression(buttonText);
  }

  /**
   * Hide all sidebar dropdowns.
   */
  function hideAllSidebarDropdowns() {
    sidebarDropdowns.forEach((dropdown) => {
      dropdown.style.display = "none";
    });
  }

  /**
   * Show the related dropdown for a sidebar category.
   */
  function showSidebarDropdown(button) {
    const sidebarItem = button.closest(".sidebar-item");
    const dropdown = sidebarItem.querySelector(".sidebar-dropdown");

    hideAllSidebarDropdowns();
    dropdown.style.display = "block";
  }

  /**
   * Fill a sidebar dropdown with related options.
   */
  function fillSidebarDropdown(category, dropdown) {
    const optionsMap = {
      currency: ["USD", "EUR", "INR", "GBP"],
      volume: ["Liter", "Milliliter", "Gallon"],
      length: ["Meter", "Kilometer", "Centimeter"],
      weight: ["Kilogram", "Gram", "Pound"],
      temperature: ["Celsius", "Fahrenheit", "Kelvin"],
      energy: ["Joule", "Kilojoule", "Calorie"],
      area: ["Square Meter", "Square Kilometer", "Acre"],
      speed: ["m/s", "km/h", "mph"],
      time: ["Second", "Minute", "Hour"],
      power: ["Watt", "Kilowatt", "Horsepower"],
    };

    const options = optionsMap[category] || [];

    dropdown.innerHTML = "";

    options.forEach((option) => {
      const optionItem = document.createElement("div");
      optionItem.className = "sidebar-option";
      optionItem.textContent = option;
      dropdown.appendChild(optionItem);
    });
  }

  /**
   * Initialize all sidebar dropdowns with sample options.
   */
  function initializeSidebarDropdowns() {
    sidebarButtons.forEach((button) => {
      const category = button.id.replace("-button", "");
      const dropdown = button.parentElement.querySelector(".sidebar-dropdown");
      fillSidebarDropdown(category, dropdown);

      button.addEventListener("click", function () {
        showSidebarDropdown(button);
      });
    });
  }

  /**
   * Setup calculator key buttons.
   */
  function setupCalculatorButtons() {
    calculatorButtons.forEach((button) => {
      button.addEventListener("click", handleCalculatorButtonClick);
    });
  }

  /**
   * Close dropdowns when clicking outside the sidebar.
   */
  function setupOutsideClickHandler() {
    document.addEventListener("click", function (event) {
      const clickedInsideSidebar = event.target.closest(".sidebar-item");

      if (!clickedInsideSidebar) {
        hideAllSidebarDropdowns();
      }
    });
  }

  // Initialize the calculator
  setupCalculatorButtons();
  initializeSidebarDropdowns();
  setupOutsideClickHandler();
  clearAll();
});