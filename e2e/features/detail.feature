@detail
Feature: Video detail
  Description as readable text, chapters that seek, comments on demand, related videos.

  Scenario: The detail page shows chapters, description, comments and related videos
    Given pipe is set up with the fixture instance
    When I open "/watch?v=gar4U3n-ILY"
    Then I see "Chapters"
    And I see "Related"
    When I click "Show"
    Then I see "Comments"

  Scenario: Tapping a chapter while playing seeks there
    Given a video is playing
    When I click "0:00"
    Then the player phase becomes "playing"

  Scenario: A premiere that has not aired is explained instead of played
    Given pipe is set up with the fixture instance
    When I open "/watch?v=premiere0001"
    Then I see "Premiere That Has Not Aired Yet"
