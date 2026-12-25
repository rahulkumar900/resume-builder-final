import { permanentRedirect } from 'next/navigation';

export default function DownloadResumeFreePdfRedirectPage() {
  permanentRedirect('/free-resume-builder');
}
