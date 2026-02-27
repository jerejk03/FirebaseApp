import { initializeApp } from 'firebase/app'
import { getFirestore, Firestore,collection,addDoc, serverTimestamp, getDocs, 
query, orderBy, onSnapshot, doc, deleteDoc } from 'firebase/firestore'
import { firebaseConfig } from './firebaseConfig'

const app = initializeApp(firebaseConfig)
const firestore: Firestore = getFirestore(app)

const MESSAGES: string = 'messages'

export {
    firestore,
    collection,
    addDoc,
    MESSAGES,
    serverTimestamp,
    getDocs,
    query,
    orderBy,
    onSnapshot,
    doc,
    deleteDoc
}