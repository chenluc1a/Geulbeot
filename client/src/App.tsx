import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

import { OnboardingPage } from './pages/OnboardingPage';
import { InyeonPage } from './pages/InyeonPage';
import { MatchResultPage } from './pages/MatchResultPage';
import { DamsodangPage } from './pages/DamsodangPage';
import { SeosingakInboxPage, SeosingakComposePage, SeosingakReadPage } from './pages/SeosingakPages';
import { CharSelectPage, SayurokPage, NondanPage } from './pages/SubPages';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<OnboardingPage />} />
        <Route path="/inyeon" element={<InyeonPage />} />
        <Route path="/match" element={<MatchResultPage />} />
        <Route path="/chars" element={<CharSelectPage />} />
        <Route path="/sayurok" element={<SayurokPage />} />
        <Route path="/nondan" element={<NondanPage />} />
        
        <Route path="/damsodang/:characterId" element={<DamsodangPage />} />
        <Route path="/seosingak/inbox/:characterId" element={<SeosingakInboxPage />} />
        <Route path="/seosingak/compose/:characterId" element={<SeosingakComposePage />} />
        <Route path="/seosingak/read/:letterId" element={<SeosingakReadPage />} />
      </Routes>
    </BrowserRouter>
  );
}
