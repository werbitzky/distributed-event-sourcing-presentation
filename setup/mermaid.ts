import { defineMermaidSetup } from '@slidev/types'

export default defineMermaidSetup(() => {
  return {
    theme: 'dark',
    themeVariables: {
      primaryColor: '#1e293b',
      primaryBorderColor: '#06b6d4',
      primaryTextColor: '#e2e8f0',
      lineColor: '#475569',
      secondaryColor: '#1e293b',
      tertiaryColor: '#0f172a',
      noteBkgColor: '#1e293b',
      noteTextColor: '#e2e8f0',
      actorBkg: '#1e293b',
      actorBorder: '#06b6d4',
      actorTextColor: '#e2e8f0',
      signalColor: '#e2e8f0',
      signalTextColor: '#e2e8f0',
      labelBoxBkgColor: '#1e293b',
      labelBoxBorderColor: '#475569',
      labelTextColor: '#e2e8f0',
      loopTextColor: '#a855f7',
      activationBorderColor: '#06b6d4',
      sequenceNumberColor: '#a855f7',
      edgeLabelBackground: '#0f172a',
      clusterBkg: 'rgba(30,41,59,0.5)',
      clusterBorder: '#475569',
    },
  }
})
