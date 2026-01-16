import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { Plp } from './pages/plp/plp';
import { Pdp } from './pages/pdp/pdp';
import { Error } from './components/error/error';

export const routes: Routes = [
    { path: '', component: Home },
    { path: 'category/:id', component: Plp },
    { path: 'product/:id', component: Pdp },
    { path: '**', component: Error }
];
