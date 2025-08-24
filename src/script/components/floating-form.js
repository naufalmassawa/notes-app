class FloatingForm extends HTMLElement {
  _shadowRoot = null;
  _style = null;
  _modal = null;
  _form = null;
  _titleValidation = null;
  _bodyValidation = null;
  _saveButton = null;

  constructor() {
    super();

    this._shadowRoot = this.attachShadow({ mode: 'open' });
    this._style = document.createElement('style');
    this.style.display = 'none';
  }

  _updateStyle() {
    this._style.textContent = `
      :host {
        position: fixed;
        inset: 0;
        z-index: 2000;
      }

      .overlay {
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: 100vh;
      }

      .modal {
        background: #fff;
        border-radius: 10px;
        box-shadow: 0 2px 24px rgba(0, 0, 0, 0.2);
        padding: 20px;
        max-width: 500px;
        width: 100%;
      }

      .actions {
        display: flex;
        justify-content: flex-end;
        gap: 1rem;
        margin-top: 1rem;
      }

      #saveButton {
        background-color: #fff;
        color: #113F67;
        border: none;
        font-weight: bold;
        font-size: 16px;
      }

      #saveButton:hover {
        color: #34699A;
        cursor: pointer;
      }

      #discardButton {
        background-color: #fff;
        border: none;
        font-weight: bold;
        font-size: 16px;
      }

      #discardButton:hover {
        color: #555555ff;
        cursor: pointer;
      }

      .input-container {
        display: flex;
        flex-direction: column;
        align-items: center;
        width: 100%;
      }

      input, textarea {
        padding: 10px;
        width: 480px;
        max-width: 480px;
        border-radius: 4px;
        border: 1px solid #aaa;
        font-family: 'Quicksand', sans-serif;
      }

      input {
        font-size: 20px;
        font-weight: 600;
      }
      
      textarea {
        font-size: 16px;
      }

      .validation-message {
        color: red;
        font-size: 12px;
        margin: 4px 0 8px 0;
      }
    `;
  }

  _emptyContent() {
    this._shadowRoot.innerHTML = '';
  }

  connectedCallback() {
    this.render();
    this._form = this._shadowRoot.querySelector('form');
    const discardButton = this._shadowRoot.getElementById('discardButton');

    this._titleValidation = this._shadowRoot.getElementById('titleValidation');
    this._bodyValidation = this._shadowRoot.getElementById('bodyValidation');

    const titleInput = this._shadowRoot.getElementById('noteTitle');
    const bodyInput = this._shadowRoot.getElementById('noteBody');

    const validate = () => {
      let valid = true;
      this._titleValidation.textContent = '';
      this._bodyValidation.textContent = '';

      // Note title validation
      if (!titleInput.value.trim()) {
        this._titleValidation.textContent = 'Title is required.';
        valid = false;
      }

      // Note body validation
      if (!bodyInput.value.trim()) {
        this._bodyValidation.textContent = 'Body is required';
        valid = false;
      }

      return valid;
    };

    titleInput.addEventListener('input', validate);
    bodyInput.addEventListener('input', validate);

    discardButton.addEventListener('click', () => this.hide());

    validate();

    this._form.addEventListener('submit', (event) => {
      event.preventDefault();

      if (!validate()) return;

      const formData = new FormData(this._form);
      const detail = Object.fromEntries(formData.entries());

      this.dispatchEvent(
        new CustomEvent('note-save', {
          detail,
          bubbles: true,
          composed: true,
        })
      );
      this.hide();
    });
  }

  show() {
    this.style.display = '';
    this._form.reset();
    setTimeout(() => {
      this._shadowRoot.querySelector('input[name="note-title"]').focus();
      if (this._titleValidation) this._titleValidation.textContent = '';
      if (this._bodyValidation) this._bodyValidation.textContent = '';
    }, 50);
  }
  hide() {
    this.style.display = 'none';
  }

  render() {
    this._emptyContent();
    this._updateStyle();

    this._shadowRoot.appendChild(this._style);
    this._shadowRoot.innerHTML += `
      <div class="overlay">
        <div class="modal">
          <form id="addNoteForm" autocomplete="off">
            <div class="input-container">
              <label>
                <input
                  type="text"
                  name="note-title"
                  id="noteTitle"
                  placeholder="Note title"
                  required
                />
                <p id="titleValidation" class="validation-message"></p>
              </label>
              <br>
              <label>
                <textarea
                  type="text"
                  name="note-body"
                  id="noteBody"
                  required
                ></textarea>
                <p id="bodyValidation" class="validation-message"></p>
              </label>
            </div>
            <div class="actions">
              <button type="submit" id="saveButton">
                Save
              </button>
              <button type="button" id="discardButton">
                Discard
              </button>
            </div>
          </form>
        </div>
      </div>
    `;
  }
}

customElements.define('floating-form', FloatingForm);
