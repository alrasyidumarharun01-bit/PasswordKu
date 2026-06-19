import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import * as CryptoJS from 'crypto-js';

export interface PasswordEntry {
  id: string;
  title: string;
  username: string;
  password: string;
  url?: string;
  category: string;
  notes?: string;
  createdAt: number;
}

@Injectable({
  providedIn: 'root'
})
export class PasswordService {
  private STORAGE_KEY = 'passwords_data_v1';
  private ENCRYPTION_KEY = 'password-ku-secret-key-123';
  
  public categories = ['Social', 'Banking', 'Work', 'Shopping', 'Entertainment', 'Personal', 'Others'];

  private passwordsSubject = new BehaviorSubject<PasswordEntry[]>([]);
  public passwords$ = this.passwordsSubject.asObservable();

  constructor() {
    this.loadPasswords();
  }

  private loadPasswords() {
    const encryptedData = localStorage.getItem(this.STORAGE_KEY);
    if (!encryptedData) {
      this.passwordsSubject.next([]);
      return;
    }

    try {
      const bytes = CryptoJS.AES.decrypt(encryptedData, this.ENCRYPTION_KEY);
      const decryptedData = bytes.toString(CryptoJS.enc.Utf8);
      const passwords = JSON.parse(decryptedData);
      this.passwordsSubject.next(passwords);
    } catch (error) {
      console.error('Failed to decrypt data:', error);
      this.passwordsSubject.next([]);
    }
  }

  private persistData() {
    const passwords = this.passwordsSubject.getValue();
    const dataString = JSON.stringify(passwords);
    const encryptedData = CryptoJS.AES.encrypt(dataString, this.ENCRYPTION_KEY).toString();
    localStorage.setItem(this.STORAGE_KEY, encryptedData);
  }

  getPasswordsValue() {
    return this.passwordsSubject.getValue();
  }

  addPassword(entry: Omit<PasswordEntry, 'id' | 'createdAt'>) {
    const current = this.getPasswordsValue();
    const newEntry: PasswordEntry = {
      ...entry,
      id: `pass_${Date.now()}`,
      createdAt: Date.now()
    };
    current.unshift(newEntry);
    this.passwordsSubject.next([...current]);
    this.persistData();
  }

  updatePassword(id: string, updates: Partial<PasswordEntry>) {
    const current = this.getPasswordsValue();
    const idx = current.findIndex(p => p.id === id);
    if (idx !== -1) {
      current[idx] = { ...current[idx], ...updates };
      this.passwordsSubject.next([...current]);
      this.persistData();
    }
  }

  deletePassword(id: string) {
    const current = this.getPasswordsValue();
    const remaining = current.filter(p => p.id !== id);
    this.passwordsSubject.next(remaining);
    this.persistData();
  }
}
