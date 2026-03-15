import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UploaderComponent } from '../../components/uploader/uploader';
import { ChatComponent } from '../../components/chat/chat';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, UploaderComponent, ChatComponent],
  templateUrl: './home.component.html',
})
export class HomeComponent {}

