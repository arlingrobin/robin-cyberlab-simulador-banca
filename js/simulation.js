/* ==========================================================================
   ROBIN CYBERLAB — Simulador educativo de banca
   Lógica de interfaz (JavaScript Vanilla)
   --------------------------------------------------------------------------
   Principios de seguridad de este archivo:
   · No usa localStorage, sessionStorage, cookies ni IndexedDB.
   · No realiza solicitudes de red (fetch, XHR, WebSocket, sendBeacon).
   · No implementa formularios ni autenticación.
   · No registra eventos de teclado ni valores introducidos.
   · El estado de la autoevaluación vive únicamente en memoria.
   ========================================================================== */
(function () {
  "use strict";

  /* ------------------------------------------------------------------------
     1. Referencias principales
     ------------------------------------------------------------------------ */
  const views = {
    simulacion: document.getElementById("vista-simulacion"),
    capacitacion: document.getElementById("capacitacion"),
  };

  const headings = {
    simulacion: document.getElementById("titulo-simulacion"),
    capacitacion: document.getElementById("titulo-capacitacion"),
  };

  const pageTitles = {
    simulacion: "Robin CyberLab | Simulador educativo de banca",
    capacitacion: "Robin CyberLab | Guía contra el phishing",
  };

  let currentView = "simulacion";

  /* ------------------------------------------------------------------------
     2. Navegación entre vistas mediante hash
     ------------------------------------------------------------------------
     Se utiliza el fragmento de la URL (#capacitacion, #inicio, #reporte...)
     para permitir enlaces directos, el botón Atrás del navegador y GitHub
     Pages. No se guarda ningún dato de la persona que navega.
     ------------------------------------------------------------------------ */

  /**
   * Devuelve el elemento apuntado por el hash actual, sin lanzar errores
   * si el fragmento contiene caracteres inválidos.
   * @returns {Element|null}
   */
  function getHashTarget() {
    if (!window.location.hash || window.location.hash === "#") {
      return null;
    }

    try {
      const id = decodeURIComponent(window.location.hash.slice(1));
      return document.getElementById(id);
    } catch (error) {
      return null;
    }
  }

  /**
   * Determina qué vista corresponde al hash recibido.
   * @param {string} hash
   * @returns {"simulacion"|"capacitacion"|null} null conserva la vista actual.
   */
  function resolveViewFromHash(hash) {
    if (!hash || hash === "#" || hash === "#inicio") {
      return "simulacion";
    }

    if (hash === "#capacitacion") {
      return "capacitacion";
    }

    const target = getHashTarget();
    if (!target) {
      return null;
    }

    if (target === views.capacitacion || views.capacitacion.contains(target)) {
      return "capacitacion";
    }

    if (target === views.simulacion || views.simulacion.contains(target)) {
      return "simulacion";
    }

    return null;
  }

  /**
   * Muestra una vista y oculta la otra.
   * @param {"simulacion"|"capacitacion"} name
   * @param {{focusHeading?: boolean, scrollTop?: boolean}} [options]
   */
  function showView(name, options) {
    const settings = options || {};
    const targetView = views[name];

    if (!targetView) {
      return;
    }

    Object.keys(views).forEach(function (key) {
      if (views[key]) {
        views[key].hidden = key !== name;
      }
    });

    currentView = name;
    document.title = pageTitles[name];

    if (settings.scrollTop) {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    }

    if (settings.focusHeading && headings[name]) {
      headings[name].focus({ preventScroll: true });
    }
  }

  /**
   * Desplaza el foco y la vista hacia un destino interno después de cambiar
   * de sección. Se ejecuta en el siguiente frame para que el navegador ya
   * haya aplicado el cambio de visibilidad.
   * @param {Element} target
   */
  function focusHashTarget(target) {
    if (!target) {
      return;
    }

    if (!target.hasAttribute("tabindex") && !/^(A|BUTTON|INPUT)$/i.test(target.tagName)) {
      target.setAttribute("tabindex", "-1");
    }

    try {
      target.focus({ preventScroll: true });
    } catch (error) {
      /* Algunos navegadores antiguos no aceptan preventScroll. */
    }

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (typeof target.scrollIntoView === "function") {
      target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    }
  }

  /**
   * Sincroniza la interfaz con el hash actual.
   * @param {{initial?: boolean}} [options]
   */
  function syncViewWithHash(options) {
    const settings = options || {};
    const hash = window.location.hash;
    const resolvedView = resolveViewFromHash(hash);
    const nextView = resolvedView || currentView;
    const viewChanged = nextView !== currentView;
    const target = getHashTarget();

    // En cada cambio de vista se enfoca el encabezado correspondiente para
    // que lectores de pantalla y teclado retomen el contexto. Si el hash
    // apunta a un destino interno, focusHashTarget lo enfocará después.
    showView(nextView, {
      focusHeading: settings.initial || viewChanged,
      scrollTop: hash === "#inicio",
    });

    if (viewChanged && hash === "#capacitacion") {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    }

    // #inicio apunta al body para que el enlace tenga un destino real; en ese
    // caso el foco se mantiene en el encabezado de la vista, no en el body.
    if (target && target !== views[nextView] && target !== document.body) {
      window.requestAnimationFrame(function () {
        focusHashTarget(target);
      });
    }
  }

  // Estado inicial: la vista de simulación es la predeterminada.
  if (views.simulacion && views.capacitacion) {
    syncViewWithHash({ initial: true });

    window.addEventListener("hashchange", function () {
      syncViewWithHash();
    });
  }

  /* ------------------------------------------------------------------------
     3. Teclado virtual ilustrativo
     ------------------------------------------------------------------------
     El botón solo muestra u oculta la ilustración. Las teclas son elementos
     <span> sin eventos; no existe captura de pulsaciones ni entrada de texto.
     ------------------------------------------------------------------------ */
  const keyboardToggle = document.getElementById("keyboardToggle");
  const virtualKeyboard = document.getElementById("virtualKeyboard");

  if (keyboardToggle && virtualKeyboard) {
    keyboardToggle.addEventListener("click", function () {
      const isExpanded = keyboardToggle.getAttribute("aria-expanded") === "true";
      const nextExpanded = !isExpanded;

      keyboardToggle.setAttribute("aria-expanded", String(nextExpanded));
      keyboardToggle.textContent = nextExpanded ? "Ocultar teclado" : "Mostrar teclado";
      virtualKeyboard.hidden = !nextExpanded;
    });
  }

  /* ------------------------------------------------------------------------
     4. Diálogos informativos accesibles
     ------------------------------------------------------------------------
     Se usa el elemento nativo <dialog>, que aporta trampa de foco, cierre con
     Escape y semántica de modal sin dependencias externas.
     ------------------------------------------------------------------------ */
  const dialogTriggers = document.querySelectorAll("[data-dialog]");
  const dialogClosers = document.querySelectorAll("[data-close-dialog]");

  dialogTriggers.forEach(function (trigger) {
    trigger.addEventListener("click", function () {
      const dialogId = "dialog-" + trigger.getAttribute("data-dialog");
      const dialog = document.getElementById(dialogId);

      if (!dialog) {
        return;
      }

      if (typeof dialog.showModal === "function") {
        dialog.showModal();
      } else {
        dialog.setAttribute("open", "");
      }
    });
  });

  dialogClosers.forEach(function (closer) {
    closer.addEventListener("click", function () {
      const dialog = closer.closest("dialog");
      if (dialog) {
        dialog.close();
      }
    });
  });

  // Cierra al pulsar el fondo del diálogo (no el contenido).
  document.querySelectorAll("dialog.info-dialog").forEach(function (dialog) {
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) {
        dialog.close();
      }
    });
  });

  /* ------------------------------------------------------------------------
     5. Autoevaluación de dominios (solo en memoria)
     ------------------------------------------------------------------------ */

  /**
   * Texto legible para cada elección.
   * @param {string} choice
   * @returns {string}
   */
  function choiceLabel(choice) {
    return choice === "safe" ? "“Parece seguro”" : "“Es sospechoso”";
  }

  /**
   * Inicializa el ejercicio si existe en la página.
   */
  function initQuiz() {
    const quiz = document.getElementById("quiz");
    const result = document.getElementById("quizResult");
    const resultText = result ? result.querySelector(".quiz-result-text") : null;
    const resetButton = document.getElementById("quizReset");

    if (!quiz || !result || !resultText) {
      return;
    }

    const items = Array.prototype.slice.call(quiz.querySelectorAll(".quiz-item"));
    let answered = 0;
    let score = 0;

    /**
     * Actualiza el mensaje de progreso. No persiste nada fuera de la página.
     */
    function updateResult() {
      if (answered < items.length) {
        resultText.textContent =
          "Has respondido " + answered + " de " + items.length +
          ". Selecciona una opción en los casos restantes.";
        result.classList.remove("is-complete");
        return;
      }

      result.classList.toggle("is-complete", score === items.length);

      if (score === items.length) {
        resultText.textContent =
          "Resultado: " + score + " de " + items.length +
          ". Excelente: verificas el dominio antes de confiar.";
      } else if (score > 0) {
        resultText.textContent =
          "Resultado: " + score + " de " + items.length +
          ". Repasa la sección de dominios y vuelve a intentarlo.";
      } else {
        resultText.textContent =
          "Resultado: 0 de " + items.length +
          ". Revisa la anatomía del dominio y la regla de la primera barra.";
      }
    }

    items.forEach(function (item) {
      const buttons = Array.prototype.slice.call(item.querySelectorAll(".quiz-opt"));
      const feedback = item.querySelector(".quiz-feedback");

      buttons.forEach(function (button) {
        button.addEventListener("click", function () {
          if (item.dataset.answered === "true") {
            return;
          }

          item.dataset.answered = "true";
          item.classList.add("is-answered");

          const choice = button.getAttribute("data-choice");
          const correctChoice = item.getAttribute("data-correct");
          const isCorrect = choice === correctChoice;

          buttons.forEach(function (candidate) {
            candidate.disabled = true;
            const candidateChoice = candidate.getAttribute("data-choice");

            if (candidateChoice === choice) {
              candidate.classList.add(isCorrect ? "is-correct" : "is-wrong");
            }

            if (!isCorrect && candidateChoice === correctChoice) {
              candidate.classList.add("is-correct");
            }
          });

          item.classList.add(isCorrect ? "is-correct" : "is-wrong");

          if (feedback) {
            feedback.textContent = isCorrect
              ? "Correcto. Identificaste el dominio real antes de confiar."
              : "Incorrecto. La respuesta correcta es " + choiceLabel(correctChoice) + ".";
            feedback.classList.add(isCorrect ? "is-correct" : "is-wrong");
          }

          answered += 1;
          if (isCorrect) {
            score += 1;
          }

          updateResult();
        });
      });
    });

    if (resetButton) {
      resetButton.addEventListener("click", function () {
        answered = 0;
        score = 0;

        items.forEach(function (item) {
          delete item.dataset.answered;
          item.classList.remove("is-answered", "is-correct", "is-wrong");

          item.querySelectorAll(".quiz-opt").forEach(function (button) {
            button.disabled = false;
            button.classList.remove("is-correct", "is-wrong");
          });

          const feedback = item.querySelector(".quiz-feedback");
          if (feedback) {
            feedback.textContent = "";
            feedback.classList.remove("is-correct", "is-wrong");
          }
        });

        result.classList.remove("is-complete");
        resultText.textContent =
          "Aún no has respondido. Selecciona una opción en cada caso.";
      });
    }

    updateResult();
  }

  initQuiz();

  /* ------------------------------------------------------------------------
     6. Impresión de la guía educativa
     ------------------------------------------------------------------------ */
  const printButton = document.getElementById("printGuide");

  if (printButton) {
    printButton.addEventListener("click", function () {
      window.print();
    });
  }
})();
