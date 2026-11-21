# Presentation Notes: Vietnamese Sentiment Classification

Speaker notes for [text.ipynb](../notebooks/text.ipynb). Allow about 7–9 minutes. Numbers refer to the notebook’s saved execution; check them if you rerun the analysis.

## 1. Introduce the question

**Show:** Notebook introduction and workflow.

**Say:** “Our goal is to classify Vietnamese student feedback as negative, neutral or positive. We compare lightweight machine-learning models and examine which classes remain difficult.”

“We use UIT-VSFC, a labeled student-feedback corpus. This is a three-class classification problem: the output is a sentiment label for each text.”

## 2. Explain the dataset and integrity checks

**Show:** Split summary, missing values and overlap checks.

| Split | Samples | Purpose |
| --- | ---: | --- |
| Training | 11,426 | Learn features and model parameters |
| Validation | 1,583 | Compare candidates and select a model |
| Test | 3,166 | Evaluate the selected model |
| Total | 16,175 | Full corpus |

**Say:** “We preserve the dataset’s predefined splits. The cleaned data has no missing texts or labels, no duplicate text-and-label pairs, and no exact text shared between splits.”

**If asked about leakage:** Model fitting uses training data only during selection. However, the descriptive EDA includes test labels, so this is not a completely blind exploration protocol. A stricter future experiment would restrict EDA to training data.

## 3. Present the main EDA findings

**Show:** Class distribution, feedback-length chart and split percentages.

**Say:** “Neutral feedback represents only about 4–5% of each split. A model can score well on accuracy while failing on this smaller class, so we select models using Macro-F1.”

“Macro-F1 averages the three class F1 scores equally. Weighted F1 gives more influence to frequent classes.”

“Negative feedback averages 16.9 whitespace-separated tokens, compared with 12.2 for positive and 9.8 for neutral feedback. These are token counts, not Vietnamese word-segmentation results.”

**Point out:** Class proportions are similar across splits. Phrase frequencies show associations, but a phrase’s meaning depends on context and negation.

## 4. Explain preprocessing and the baseline

**Show:** Raw versus normalized examples, followed by the dummy classifier.

**Say:** “We normalize Unicode and case, remove URLs and e-mails, and simplify whitespace. We preserve Vietnamese accents because removing them could change meaning.”

“Our baseline always predicts the most frequent training class. It achieves 50.85% validation accuracy but zero neutral recall. This shows why accuracy alone is insufficient.”

**If asked about TF-IDF:** It converts text into numeric features, giving more weight to terms that distinguish documents and less to terms appearing throughout the corpus. The vocabulary is learned inside each training pipeline.

## 5. Compare the candidate models

**Show:** Validation score table and comparison chart.

| Candidate | Validation Macro-F1 |
| --- | ---: |
| Balanced word unigram logistic regression | 0.7136 |
| Unbalanced word unigram/bigram logistic regression | 0.6754 |
| Balanced word unigram/bigram logistic regression | 0.7509 |
| Balanced character TF-IDF + LinearSVC | 0.7669 |

**Say:** “Balanced weights increase the influence of rare classes during training. Character features use short character sequences, which can capture spelling fragments and local patterns without an external Vietnamese tokenizer.”

“The character SVM has the highest validation Macro-F1, so we select it before computing final test metrics.”

**Explain the extension:** Under otherwise matching balanced word-model settings, adding bigrams improves Macro-F1 by 0.0373 but lowers neutral recall by 0.0959. Improving one metric does not guarantee improvement in every class.

## 6. Present the final test results

**Show:** Final classification report and confusion matrix.

**Say:** “After selection, we refit the character SVM on training plus validation data. On the test set, it achieves 88.12% accuracy, Macro-F1 0.7504 and weighted F1 0.8823.”

| Class | Test F1 | Test samples |
| --- | ---: | ---: |
| Negative | 0.8995 | 1,409 |
| Neutral | 0.4380 | 167 |
| Positive | 0.9138 | 1,590 |

“Rows in the confusion matrix are actual labels; columns are predictions. Only 76 of 167 neutral examples are correctly identified, giving 45.5% neutral recall. The largest error direction is positive to negative, with 118 cases.”

## 7. Discuss errors and model interpretation

**Show:** Misclassified examples, length-band results and word-model feature weights.

**Say:** “We inspect actual mistakes rather than assuming every error has the same cause. Short, implicit or mixed feedback may be difficult, but individual examples must support that explanation.”

“Neutral recall is 75% for short feedback and 8% for long feedback. There are only 25 long neutral examples, so this is a descriptive finding with limited support.”

“The word model associates ‘tốt’, ‘dễ hiểu’ and ‘nhiệt tình’ with positive sentiment. These coefficients explain the balanced word logistic-regression model, not the selected character SVM. They are learned associations, not causal effects.”

## 8. Demonstrate predictions and close

**Show:** Example predictions and final summary.

**Say:** “The same preprocessing and fitted model can classify new sentences. These examples demonstrate usage; they are not another accuracy test.”

“The main result is that the balanced character SVM performs best among our candidates by validation Macro-F1. Neutral feedback remains the main weakness. A next step could compare a Vietnamese pretrained model under a protected evaluation protocol.”

## Quick answers

- **Why not select by accuracy?** The neutral class is small; Macro-F1 makes its performance count equally.
- **Does balancing always help?** It improves this word model’s Macro-F1, but can trade accuracy or precision for minority-class sensitivity.
- **Is the model proven best for Vietnamese sentiment?** No. It wins among these candidates on this corpus and split.
- **Can the text data show a time trend?** No. The notebook has no timestamps for that analysis.

## References

- [Notebook and saved results](../notebooks/text.ipynb)
- [UIT-VSFC dataset mirror](https://huggingface.co/datasets/ura-hcmut/UIT-VSFC)
