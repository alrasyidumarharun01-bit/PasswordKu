import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { 
  IonContent, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, 
  IonIcon, IonModal, IonSelect, IonSelectOption, IonSpinner, AlertController, ToastController 
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { 
  add, search, keyOutline, personOutline, copyOutline, 
  eyeOutline, eyeOffOutline, trashOutline, createOutline, 
  refreshOutline, lockClosedOutline, closeCircle, checkmarkCircleOutline
} from 'ionicons/icons';
import { PasswordService, PasswordEntry } from '../../services/password.service';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  standalone: true,
  imports: [
    CommonModule, FormsModule, IonContent, IonHeader, IonToolbar, 
    IonTitle, IonButtons, IonButton, IonIcon, IonModal, IonSelect, IonSelectOption, IonSpinner
  ]
})
export class HomePage implements OnInit {
  private passwordService = inject(PasswordService);
  private alertController = inject(AlertController);
  private toastController = inject(ToastController);

  passwords: PasswordEntry[] = [];
  filteredPasswords: PasswordEntry[] = [];
  categories = this.passwordService.categories;

  searchQuery = '';
  selectedCategory = 'All';
  showPasswords: { [key: string]: boolean } = {};
  isLoading = true;

  // Icons
  add = add;
  search = search;
  keyOutline = keyOutline;
  personOutline = personOutline;
  copyOutline = copyOutline;
  eyeOutline = eyeOutline;
  eyeOffOutline = eyeOffOutline;
  trashOutline = trashOutline;
  createOutline = createOutline;
  refreshOutline = refreshOutline;
  lockClosedOutline = lockClosedOutline;

  // Modal State
  isModalOpen = false;
  editingEntry: PasswordEntry | null = null;
  formData: any = {
    title: '',
    username: '',
    password: '',
    category: 'Others',
    url: '',
    notes: ''
  };

  constructor() {
    addIcons({ 
      add, search, keyOutline, personOutline, copyOutline, 
      eyeOutline, eyeOffOutline, trashOutline, createOutline, 
      refreshOutline, lockClosedOutline, closeCircle, checkmarkCircleOutline
    });
  }

  ngOnInit() {
    this.passwordService.passwords$.subscribe(res => {
      this.passwords = res;
      this.applyFilter();
    });

    // Simulate initial loading
    setTimeout(() => {
      this.isLoading = false;
    }, 2500);
  }

  applyFilter() {
    this.filteredPasswords = this.passwords.filter(p => {
      const matchSearch = p.title.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
                          p.username.toLowerCase().includes(this.searchQuery.toLowerCase());
      const matchCat = this.selectedCategory === 'All' || p.category === this.selectedCategory;
      return matchSearch && matchCat;
    });
  }

  async deleteEntry(id: string) {
    const alert = await this.alertController.create({
      header: 'Konfirmasi',
      message: 'Yakin ingin menghapus akun ini?',
      buttons: [
        { text: 'Batal', role: 'cancel' },
        { 
          text: 'Hapus', 
          role: 'destructive',
          handler: () => {
            this.passwordService.deletePassword(id);
            this.presentToast('Akun berhasil dihapus');
          }
        }
      ]
    });
    await alert.present();
  }

  openModal(entry?: PasswordEntry) {
    if (entry) {
      this.editingEntry = entry;
      this.formData = { ...entry };
    } else {
      this.editingEntry = null;
      this.formData = {
        title: '',
        username: '',
        password: '',
        category: 'Others',
        url: '',
        notes: ''
      };
    }
    this.isModalOpen = true;
  }

  closeModal() {
    this.isModalOpen = false;
  }

  saveEntry() {
    if (!this.formData.title || !this.formData.username || !this.formData.password) {
      this.presentToast('Mohon isi semua field wajib');
      return;
    }

    if (this.editingEntry) {
      this.passwordService.updatePassword(this.editingEntry.id, this.formData);
      this.presentToast('Akun berhasil diperbarui');
    } else {
      this.passwordService.addPassword(this.formData);
      this.presentToast('Akun berhasil ditambahkan');
    }
    this.closeModal();
  }

  generatePass() {
    const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+";
    let retVal = "";
    for (let i = 0; i < 16; ++i) {
      retVal += charset.charAt(Math.floor(Math.random() * charset.length));
    }
    this.formData.password = retVal;
  }

  copyToClipboard(text: string, label: string) {
    navigator.clipboard.writeText(text);
    this.presentToast(`${label} disalin ke clipboard`);
  }

  togglePassword(id: string) {
    this.showPasswords[id] = !this.showPasswords[id];
  }

  async presentToast(message: string) {
    const toast = await this.toastController.create({
      message,
      duration: 2000,
      position: 'bottom'
    });
    await toast.present();
  }
}
