This dashboard uses the Seattle Real-Time Fire 911 Calls dataset from Seattle Open Data and an updated Resource Allocation file. Each row is a recorded emergency response call. The dataset includes 2,226,679 from November of 2003 to November 17th of 2026. 
The original source can be found here: https://cos-data.seattle.gov/Public-Safety/Seattle-Real-Time-Fire-911-Calls/kzjm-xkqj
The Hugging Face Data can be found here: https://huggingface.co/datasets/darling-morgan/Seattle_911_calls/blob/main/seattle_fire_911.parquet
The updated dashboard in GitHub can be found here: https://morganander.github.io/seattle-fire-911-dashboard/seattle_fire_911.resource_allocation.html

I chose Option A as my parquet file is only 48MB.

My Dashboard menus include:
Call Year: How has emergency call volume changed over time?
Incident Type: How do call volumes and patterns differ between types of incidents?
Time of Day: How does the emergency call volume differ between AM and PM?

Using any of the menus will produce narrrowed selections based on your choices (i.e. data adjusts to show you what you selected).

During the initial set up process, I did have some difficulty getting the URLs to work, both when building the Hugging Face source and connecting it to this database. I also tried to import using the Hugging Face repository URL instead of the direct Parquet file URL. DuckDB returned a Binder Error because it could not read the repository page as a data file. The issue was resolved by identifying the correct file URL and confirming that the dataset was already stored locally.
