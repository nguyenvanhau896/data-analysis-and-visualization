# Presentation Notes: Urban Air Quality Time Series

Speaker notes for [optional.ipynb](../notebooks/optional.ipynb). Allow about 7–9 minutes. Numbers refer to the notebook’s saved execution; check them if you rerun the analysis.

## 1. Introduce the question

**Show:** Notebook introduction.

**Say:** “We investigate how nitrogen dioxide changes over time and whether combining a weekly SARIMA forecast with a linear trend improves forecasts of its daily average. We use the UCI Air Quality dataset from one monitoring deployment in an Italian city.”

“The target is `NO2(GT)`, measured by a reference analyzer in micrograms per cubic metre. The cleaned CSV covers 10 March 2004 to 4 April 2005.”

**Clarify the row count:** UCI lists 9,358 instances. After removing blank source records and cleaning timestamps, this notebook has a 9,357-hour grid. Report the source metadata and processed count separately.

## 2. Explain the source fields

**Show:** Source-fields dictionary and the first rows.

**Say:** “The dataset combines timestamps, reference pollutant measurements, five sensor responses and weather measurements. These fields have different meanings and units.”

| Fields | Meaning and units |
| --- | --- |
| `Date`, `Time` | Date and hour of observation |
| `CO(GT)` | Reference carbon monoxide, mg/m³ |
| `NMHC(GT)` | Reference non-methane hydrocarbons, µg/m³ |
| `C6H6(GT)` | Reference benzene, µg/m³ |
| `NOx(GT)` | Reference nitrogen oxides, parts per billion |
| `NO2(GT)` | Reference nitrogen dioxide, µg/m³; forecasting target |
| `PT08.S1(CO)` | Sensor response nominally targeting CO |
| `PT08.S2(NMHC)` | Sensor response nominally targeting non-methane hydrocarbons |
| `PT08.S3(NOx)` | Sensor response nominally targeting nitrogen oxides |
| `PT08.S4(NO2)` | Sensor response nominally targeting nitrogen dioxide |
| `PT08.S5(O3)` | Sensor response nominally targeting ozone |
| `T` | Air temperature, °C |
| `RH` | Relative humidity, % |
| `AH` | Absolute humidity; unit not specified in UCI’s field description |

**Emphasize:** Sensor responses are not reference pollutant concentrations, and their units are not specified in UCI’s description. A nominal target does not imply that the sensor responds only to that gas.

## 3. Explain cleaning and missing data

**Show:** Timestamp-cleaning output and missingness plot.

**Say:** “The CSV uses semicolons and decimal commas. We combine date and time, validate the components, and allow 24:00:00 to roll into the next day. Duplicate timestamps, if present, are averaged.”

“The value -200 means missing data. Treating it as pollution would create false negative readings and distort averages. We replace it with missing values and preserve gaps on a complete hourly grid.”

“NO₂ is missing for 1,642 hours, or 17.5% of the grid. The missingness plot shows when coverage is poor; we do not fill these targets for fitting or scoring.”

## 4. Describe the observed patterns

**Show:** Hourly trace, rolling mean, hourly/weekday/monthly profiles and correlations.

**Say:** “The 24-hour rolling mean smooths short-term fluctuations. Average NO₂ is highest around 19:00 and lowest around 04:00. Sundays have the lowest weekday mean.”

“Coverage matters: the 03:00 average uses only 26 readings, much fewer than most hours. Monthly comparisons also have unequal coverage.”

**Avoid overclaiming:** Traffic could be a possible explanation for daily patterns, but this analysis does not establish the cause. Correlations show co-movement, and roughly one year of observations is insufficient to establish robust annual seasonality.

## 5. Explain the forecasting setup

**Show:** Daily series with the test-period boundary.

**Say:** “We average the available hourly NO₂ readings within each calendar day. Days without valid readings remain missing, and daily means may have different hourly coverage.”

“We reserve the final 30 calendar days, 6 March to 4 April 2005, for the holdout. There are 327 observed training days and 30 observed test days. All forecasts are made from the same cutoff, using the daily NO₂ history available at that time.”

Explain the baselines briefly:

- **Last observed value:** Repeat the latest available training daily mean.
- **Training weekday mean:** Predict the historical training average for each weekday.
- **Linear trend:** Fit a straight line against elapsed calendar days and extrapolate it.

## 6. Select the forecast model

**Show:** The rolling validation table and mean MAE chart.

**Say:** “We compare ARIMA, weekly SARIMA, calendar SARIMAX, recursive XGBoost, and a 50/50 blend of weekly SARIMA and the linear trend. We use six earlier 14-day forecasts across 71 observed days. At each cutoff the model sees only earlier daily NO₂. The state-space model preserves missing calendar days, so a seven-day lag still means seven calendar days.”

| Model | Mean fold MAE, µg/m³ |
| --- | ---: |
| Weekly SARIMA + linear trend (50/50) | 20.86 |
| SARIMA(1,1,1)(0,0,1)[7] | 21.36 |
| Linear trend | 21.43 |
| Training weekday mean | 24.53 |
| XGBoost (recursive lags) | 26.80 |
| Last observed value | 27.31 |

“The equal-weight blend has the lowest mean MAE in rolling validation. Its lead is small relative to fold-to-fold variability. We use the validation ranking to select it for the final-month comparison.”

**If asked about model inputs:** Historical daily NO₂ values on a regular calendar grid are the input. The forecast returns one average per future day. XGBoost uses previous NO₂ readings and calendar features, feeding its predictions back for later dates. The SARIMA component models day-to-day changes and uses a weekly moving-average term. The second component projects a straight line. The forecast averages their two daily predictions.

## 7. Present the final-month results

**Show:** Forecast comparison table and plot.

| Model | MAE, µg/m³ | RMSE, µg/m³ | sMAPE |
| --- | ---: | ---: | ---: |
| Linear trend | 20.84 | 24.98 | 15.76% |
| Weekly SARIMA + linear trend (50/50) | 21.86 | 26.35 | 16.46% |
| Weekly SARIMA | 23.13 | 28.07 | 17.30% |
| Last observed value | 24.40 | 29.61 | 18.10% |
| Training weekday mean | 25.88 | 30.06 | 20.70% |
| XGBoost (recursive lags) | 26.18 | 31.72 | 19.16% |

**Say:** “Lower errors are better. MAE measures the average absolute difference from observations, while RMSE penalizes large errors more heavily. sMAPE expresses error relative to the magnitudes of the actual and predicted values; it is not a percentage accuracy.”

“The ensemble improves the original SARIMA’s final-month MAE from 23.13 to 21.86 µg/m³. The linear trend still has the lowest final-month MAE at 20.84 µg/m³. We had seen this month’s results in the earlier analysis, so treat it as a shared benchmark. The shaded interval belongs to the SARIMA component.”

## 8. Close with the limits and next step

**Say:** “The ensemble led rolling validation and improved on standalone SARIMA in the final month. The linear trend had the lowest final-month error. The two comparisons use different horizons and periods. Missing hours, uneven daily coverage and the short record limit how broadly we can generalize.”

“A next step is to check whether the ranking changes when we require stronger daily coverage, then evaluate more forecast origins and check uncertainty coverage.”

## Quick answers

- **Why preserve chronological order?** Random splitting could allow future observations to influence evaluation of earlier forecasts.
- **Why not use future weather or sensor readings?** They are unavailable at the forecast origin unless forecast separately. These baselines use only past target values.
- **Does the best trend imply pollution will keep increasing?** No. A short-period linear fit is not evidence of a permanent trend.
- **Why use a local ZIP?** It supports offline execution when the source download is unavailable; the default download uses HTTPS.

## References

- [Notebook and saved results](../notebooks/optional.ipynb)
- [UCI Air Quality dataset and field definitions](https://archive.ics.uci.edu/dataset/360/air+quality)

## 9. Additional 30-day validation and coverage checks

The notebook also compares methods using 30-day validation horizons. Six overlapping historical folds select damped seasonal ETS at mean MAE **25.34 µg/m³**, versus **27.42 µg/m³** for the linear trend. The earlier 14-day comparison answers a different forecasting-horizon question.

On the previously examined final month, Fourier Ridge achieved MAE **17.11 µg/m³** and the validation-selected ETS achieved **25.96 µg/m³**. The month has already influenced earlier work, so this is a benchmark rather than a fresh independent test. Selection remains based on historical validation.

Only 29 of the 30 observed final-month days have at least 18 valid hours. On those 29 days Fourier Ridge scores **17.16 µg/m³** and the linear trend **20.79 µg/m³**. This is a scoring sensitivity check, not a refit on high-coverage days.
