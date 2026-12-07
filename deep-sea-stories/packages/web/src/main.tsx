import { FishjamProvider } from '@fishjam-cloud/react-client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { LanguageProvider } from './contexts/Language.tsx';
import { TRPCClientProvider } from './contexts/trpc.tsx';
import './index.css';
import { BrowserRouter, Route, Routes } from 'react-router';
import Layout from './Layout.tsx';
import HomeView from './views/HomeView.tsx';
import RoomView from './views/RoomView.tsx';
import PromoWidget from './components/PromoWidget.tsx';

const queryClient = new QueryClient({
	defaultOptions: {
		queries: {
			retryDelay: 2000,
		},
	},
});

// biome-ignore lint/style/noNonNullAssertion: root always exists
createRoot(document.getElementById('root')!).render(
	<StrictMode>
		<LanguageProvider>
			<QueryClientProvider client={queryClient}>
				<TRPCClientProvider queryClient={queryClient}>
					<FishjamProvider fishjamId={import.meta.env.VITE_FISHJAM_ID}>
						<Layout>
							<BrowserRouter>
								<Routes>
									<Route index element={<HomeView />} />
									<Route path=":roomId" element={<RoomView />} />
								</Routes>
							</BrowserRouter>
							<div className="absolute bottom-2 right-2 md:bottom-40 md:left-6 md:right-auto z-10">
								<PromoWidget />
							</div>
						</Layout>
					</FishjamProvider>
				</TRPCClientProvider>
			</QueryClientProvider>
		</LanguageProvider>
	</StrictMode>,
);
