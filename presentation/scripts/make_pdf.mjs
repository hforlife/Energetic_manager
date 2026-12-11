import PptxGenJS from 'C:/Users/soule/.config/opencode/skills/presentation-skill-main/node_modules/pptxgenjs';
import fs from 'fs';
const pptx = new PptxGenJS();
await pptx.load(fs.readFileSync('C:/Users/soule/Documents/PHP/pgi-edm-frontend/presentation/PGI-EDM_Presentation.pptx'));
await pptx.writeFile({ fileName: 'C:/Users/soule/Documents/PHP/pgi-edm-frontend/presentation/PGI-EDM_Presentation.pdf', compression: true });
console.log('pdf ok');
