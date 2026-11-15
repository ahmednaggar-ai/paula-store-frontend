import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface UploadedImage {
  id: string;
  url: string;
  path: string;
  originalName: string;
  mimeType: string;
}

interface UploadImagesResponse {
  data: UploadedImage[];
  total: number;
}

/** Shared admin image upload. Bulk requests are capped at 8 files. */
@Injectable({ providedIn: 'root' })
export class UploadService {
  static readonly maxImages = 8;

  private readonly http = inject(HttpClient);

  uploadImages(
    files: File[],
    options: { type?: string; folder?: string } = {},
  ): Observable<UploadedImage[]> {
    if (!files.length) {
      return throwError(() => new Error('At least one image file is required'));
    }

    if (files.length > UploadService.maxImages) {
      return throwError(
        () => new Error(`You can upload at most ${UploadService.maxImages} images at once`),
      );
    }

    const body = new FormData();
    files.forEach((file) => body.append('files', file));

    let params = new HttpParams().set('attach', 'false');
    if (options.type) {
      params = params.set('type', options.type);
    }
    if (options.folder) {
      params = params.set('folder', options.folder);
    }

    return this.http
      .post<UploadImagesResponse>(`${environment.apiUrl}/uploads/images`, body, { params })
      .pipe(map((res) => (Array.isArray(res?.data) ? res.data : [])));
  }
}
