import Utils from '../utils.js';
import Notes from '../data/local/notes.js';

const home = () => {
  const noteListContainerElement = document.querySelector('#noteListContainer');
  const noteListElement = noteListContainerElement.querySelector('note-list');
  const floatingFormElement = document.querySelector('floating-form');

  const showAllNotes = () => {
    const notes = Notes.getAll();
    displayNotes(notes);

    showNoteList();
  };

  const displayNotes = (notes) => {
    const noteItemElements = notes.map((note) => {
      const noteItemElement = document.createElement('note-item');
      noteItemElement.note = note;

      return noteItemElement;
    });

    Utils.emptyElement(noteListElement);
    noteListElement.append(...noteItemElements);
  };

  const showNoteList = () => {
    Array.from(noteListContainerElement.children).forEach((element) => {
      Utils.hideElement(element);
    });
    Utils.showElement(noteListElement);
  };

  showAllNotes();

  document.querySelector('#addButton').addEventListener('click', () => {
    floatingFormElement.show();
  });
  floatingFormElement.addEventListener('note-save', (event) => {
    const raw = event.detail;
    const mappedNote = {
      title: raw['note-title'],
      body: raw['note-body'],
    };
    Notes.add(mappedNote);
    showAllNotes();
  });
};

export default home;
