/* PracticeWorld original bridge, MIT. Research-only build; not served by production. */
#include <flite.h>
#include <stdint.h>
#include <stddef.h>
extern cst_voice *register_cmu_us_slt(const char *);
static cst_voice *voice;
static cst_wave *wave;
/* Release old samples before a new utterance; JS must copy before release. */
void pw_release(void) { if (wave) { delete_wave(wave); wave = NULL; } }
/* Initialize the compiled English SLT voice once. */
int pw_init(void) { if (!voice) { flite_init(); voice=register_cmu_us_slt(NULL); } return voice != NULL; }
/* Input must already be bounded by caller; no files or networking. */
int pw_synthesize(const char *text) { pw_release(); if (!voice || !text || !*text) return 0; wave=flite_text_to_wave(text,voice); return wave && wave->num_samples>0; }
int pw_count(void) { return wave ? wave->num_samples * wave->num_channels : 0; }
int pw_rate(void) { return wave ? wave->sample_rate : 0; }
int pw_channels(void) { return wave ? wave->num_channels : 0; }
const int16_t *pw_samples(void) { return wave ? wave->samples : NULL; }
