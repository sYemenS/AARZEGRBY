import { config } from 'dotenv';
config();

import '@/ai/flows/generate-technical-specs.ts';
import '@/ai/flows/generate-donor-project-description.ts';
import '@/ai/flows/ai-damage-validation-flow.ts';