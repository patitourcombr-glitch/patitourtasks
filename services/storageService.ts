import { initializeApp } from "firebase/app";
import { getFirestore, collection, doc, setDoc, deleteDoc, onSnapshot, writeBatch, updateDoc } from "firebase/firestore";
import { Trip, Task, Supplier, Quote, GeneralExpense, Note, StandardMessage, TaskTemplate } from '../types';

// Configuração do Firebase
const firebaseConfig = {
  apiKey: "AIzaSyAeoePcpqMhWvTHk9E0sMyiokOpPdQ-3KQ",
  authDomain: "patitourtasks.firebaseapp.com",
  projectId: "patitourtasks",
  storageBucket: "patitourtasks.firebasestorage.app",
  messagingSenderId: "901199581394",
  appId: "1:901199581394:web:2fa4d01d899fe882b6dd0b"
};

// Inicializa Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Helper para remover campos undefined (O Firebase rejeita undefined)
const cleanPayload = (data: any) => {
  const cleaned: any = {};
  Object.keys(data).forEach(key => {
    if (data[key] !== undefined) {
      cleaned[key] = data[key];
    }
  });
  return cleaned;
};

// Helper genérico para criar métodos de coleção
const createCollectionHelper = <T>(collectionName: string) => {
  return {
    subscribe: (callback: (data: T[]) => void, onError?: (error: any) => void) => {
      const unsubscribe = onSnapshot(collection(db, collectionName), (snapshot) => {
        const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as T));
        callback(items);
      }, (error) => {
          console.error(`Erro ao subscrever ${collectionName}:`, error);
          if (onError) onError(error);
      });
      return unsubscribe;
    },
    save: async (item: any) => {
      try {
        const payload = cleanPayload(item);
        await setDoc(doc(db, collectionName, item.id), payload);
        console.log(`Salvo em ${collectionName}:`, item.id);
      } catch(e) {
          console.error(`Erro ao salvar em ${collectionName}:`, e);
          throw e;
      }
    },
    delete: async (id: string) => {
      await deleteDoc(doc(db, collectionName, id));
    },
    saveBatch: async (items: any[]) => {
       if (items.length === 0) return;
       try {
           // MUDANÇA CRÍTICA: Em vez de usar batch (tudo ou nada), usamos Promise.all
           // Isso garante que se uma tarefa estiver bugada, as outras ainda salvam.
           // Além disso, evita erros de lote do Firestore.
           const promises = items.map(item => {
             const payload = cleanPayload(item);
             return setDoc(doc(db, collectionName, item.id), payload);
           });
           
           await Promise.all(promises);
           console.log(`Itens salvos em ${collectionName}: ${items.length}`);
       } catch (e) {
           console.error(`Erro CRÍTICO ao salvar lote em ${collectionName}:`, e);
           throw e;
       }
    }
  };
};

// Instâncias para cada coleção
const tripsCollection = createCollectionHelper<Trip>('trips');
const tasksCollection = createCollectionHelper<Task>('tasks');
const suppliersCollection = createCollectionHelper<Supplier>('suppliers');
const quotesCollection = createCollectionHelper<Quote>('quotes');
const expensesCollection = createCollectionHelper<GeneralExpense>('expenses');
const notesCollection = createCollectionHelper<Note>('notes');
const messagesCollection = createCollectionHelper<StandardMessage>('messages');
const taskTemplatesCollection = createCollectionHelper<TaskTemplate>('taskTemplates');

export const storageService = {
  // --- TRIPS ---
  subscribeTrips: tripsCollection.subscribe,
  saveTrip: tripsCollection.save,
  deleteTrip: tripsCollection.delete,

  // --- TASKS ---
  subscribeTasks: tasksCollection.subscribe,
  saveTasks: tasksCollection.saveBatch,
  updateTask: tasksCollection.save,
  deleteTask: tasksCollection.delete,
  
  toggleTaskCompletion: async (task: Task) => {
    const taskRef = doc(db, 'tasks', task.id);
    await updateDoc(taskRef, { isCompleted: !task.isCompleted });
  },
  
  replaceTasksForTrip: async (tripId: string, tripTasks: Task[]) => {
      await tasksCollection.saveBatch(tripTasks);
  },

  // --- SUPPLIERS ---
  subscribeSuppliers: suppliersCollection.subscribe,
  saveSupplier: suppliersCollection.save,
  deleteSupplier: suppliersCollection.delete,

  // --- QUOTES ---
  subscribeQuotes: quotesCollection.subscribe,
  saveQuote: quotesCollection.save,
  deleteQuote: quotesCollection.delete,

  // --- EXPENSES ---
  subscribeExpenses: expensesCollection.subscribe,
  saveExpense: expensesCollection.save,
  deleteExpense: expensesCollection.delete,

  // --- NOTES ---
  subscribeNotes: notesCollection.subscribe,
  saveNote: notesCollection.save,
  deleteNote: notesCollection.delete,
  toggleNoteCompletion: async (note: Note) => {
    const ref = doc(db, 'notes', note.id);
    await updateDoc(ref, { isCompleted: !note.isCompleted });
  },

  // --- MESSAGES ---
  subscribeMessages: messagesCollection.subscribe,
  saveStandardMessage: messagesCollection.save,
  deleteStandardMessage: messagesCollection.delete,

  // --- TASK TEMPLATES ---
  subscribeTaskTemplates: taskTemplatesCollection.subscribe,
  saveTaskTemplate: taskTemplatesCollection.save,
  saveTaskTemplatesBatch: taskTemplatesCollection.saveBatch,
  deleteTaskTemplate: taskTemplatesCollection.delete,

  getSuppliersOnce: async (): Promise<Supplier[]> => { return []; }
};